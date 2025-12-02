import axios from 'axios';
import type { IBorrower, IMessage } from '@/models';
import type { Channel, LLMGenerationResult, MessageAction } from '@/types';

const OLLAMA_API_URL = process.env.OLLAMA_API_URL || 'http://localhost:11434';

/**
 * Generate AI message for borrower based on context
 */
export async function generateMessage(
  borrower: IBorrower | any,
  channel: Channel,
  conversationHistory: IMessage[] | any[] = []
): Promise<LLMGenerationResult> {
  try {
    // Build conversation context
    const historyText = conversationHistory
      .map((msg: any) => {
        const sender = msg.direction === 'INCOMING' ? 'Borrower' : 'Agent';
        return `${sender}: ${msg.body}`;
      })
      .join('\n');

    // Build the prompt
    const prompt = buildPrompt(borrower, channel, historyText);

    // Call Ollama API
    const response = await axios.post(
      `${OLLAMA_API_URL}/api/generate`,
      {
        model: 'phi', // Using phi (1.6GB) for low storage. Can change to llama3 if needed.
        prompt: prompt,
        stream: false,
        options: {
          temperature: 0.7,
          top_p: 0.9,
        },
      },
      {
        timeout: 30000, // 30 second timeout
      }
    );

    const rawOutput = response.data.response;

    // Parse the LLM output
    const parsed = parseModelOutput(rawOutput, channel);

    return {
      replyText: parsed.replyText,
      subject: parsed.subject,
      action: parsed.action,
      rawOutput,
    };
  } catch (error: any) {
    console.error('Error generating message with LLM:', error.message);

    // Fallback to template-based message if LLM fails
    return generateFallbackMessage(borrower, channel, conversationHistory);
  }
}

/**
 * Build the prompt for the LLM
 */
function buildPrompt(borrower: any, channel: Channel, historyText: string): string {
  const isFirstContact = !historyText;

  let prompt = `You are a professional, empathetic collections agent helping borrowers resolve overdue payments. Your tone should be:
- Polite and respectful
- Understanding of their situation
- Solution-focused
- NOT aggressive or threatening

Borrower Information:
- Name: ${borrower.name}
- Amount Due: $${borrower.amountDue}
- Days Overdue: ${borrower.daysOverdue}
- Risk Score: ${borrower.riskScore}/5

Channel: ${channel}
`;

  if (channel === 'EMAIL') {
    prompt += `\nFormat: Email with subject line and body.\n`;
  } else if (channel === 'SMS') {
    prompt += `\nFormat: Short SMS (max 160 characters if possible).\n`;
  } else {
    prompt += `\nFormat: WhatsApp message (friendly, conversational paragraph).\n`;
  }

  if (isFirstContact) {
    prompt += `\nThis is the FIRST contact. Your task:
1. Greet them politely
2. Mention the overdue payment amount and days
3. Ask if they can discuss a payment plan
4. Offer flexibility and understanding

ACTION: Choose ONE action that best describes your message intent:
- ASK_INFO: Asking for information about their situation
- CONFIRM_PLAN: Confirming or proposing a payment plan
- REMIND_GENTLY: Gentle reminder about payment
- ESCALATE_HUMAN: Situation requires human agent

`;
  } else {
    prompt += `\nConversation History:
${historyText}

Based on the conversation above, generate an appropriate reply that:
1. Addresses the borrower's latest message
2. Moves toward resolution (payment plan, dispute resolution, etc.)
3. Remains empathetic and professional

ACTION: Choose ONE action that best describes your message intent:
- ASK_INFO: Asking for information
- CONFIRM_PLAN: Confirming or proposing a payment plan
- REMIND_GENTLY: Gentle reminder
- ESCALATE_HUMAN: Needs human intervention

`;
  }

  prompt += `\nYour response format:
ACTION: [one of the actions above]
${channel === 'EMAIL' ? 'SUBJECT: [email subject]\n' : ''}MESSAGE: [your message here]`;

  return prompt;
}

/**
 * Parse the model output to extract action, subject, and message
 */
function parseModelOutput(rawOutput: string, channel: Channel): {
  replyText: string;
  subject?: string;
  action: MessageAction | null;
} {
  let action: MessageAction | null = null;
  let subject: string | undefined;
  let replyText = '';

  const lines = rawOutput.split('\n');

  for (const line of lines) {
    // Extract ACTION
    if (line.startsWith('ACTION:')) {
      const actionText = line.replace('ACTION:', '').trim().toUpperCase();
      if (['ASK_INFO', 'CONFIRM_PLAN', 'REMIND_GENTLY', 'ESCALATE_HUMAN'].includes(actionText)) {
        action = actionText as MessageAction;
      }
    }
    // Extract SUBJECT (for email)
    else if (channel === 'EMAIL' && line.startsWith('SUBJECT:')) {
      subject = line.replace('SUBJECT:', '').trim();
    }
    // Extract MESSAGE
    else if (line.startsWith('MESSAGE:')) {
      replyText = line.replace('MESSAGE:', '').trim();
    }
    // If MESSAGE was on previous line, append remaining content
    else if (replyText && line.trim()) {
      replyText += '\n' + line;
    }
  }

  // Fallback: if parsing failed, use entire output as message
  if (!replyText) {
    replyText = rawOutput.trim();
  }

  // Clean up the reply text
  replyText = replyText
    .replace(/^MESSAGE:\s*/i, '')
    .replace(/^SUBJECT:\s*.*/gim, '')
    .replace(/^ACTION:\s*.*/gim, '')
    .trim();

  return { replyText, subject, action };
}

/**
 * Generate fallback template message if LLM fails
 */
function generateFallbackMessage(
  borrower: any,
  channel: Channel,
  conversationHistory: any[]
): LLMGenerationResult {
  const isFirstContact = conversationHistory.length === 0;

  if (channel === 'EMAIL') {
    return {
      subject: `Payment Reminder - Account ${borrower.phone}`,
      replyText: `Dear ${borrower.name},

We hope this message finds you well. We're reaching out regarding your account with an outstanding balance of $${borrower.amountDue}, which is currently ${borrower.daysOverdue} days overdue.

We understand that circumstances can change, and we're here to help. If you're experiencing financial difficulties, we'd like to work with you to create a manageable payment plan.

Could you please reach out to discuss your options? We're committed to finding a solution that works for you.

Best regards,
Collections Team`,
      action: 'ASK_INFO',
    };
  } else if (channel === 'SMS') {
    return {
      replyText: `Hi ${borrower.name}, you have an overdue payment of $${borrower.amountDue}. Can we discuss a payment plan? Reply YES to continue.`,
      action: 'ASK_INFO',
    };
  } else {
    // WhatsApp
    return {
      replyText: `Hi ${borrower.name},

I hope you're doing well. I'm reaching out about your account which currently has an overdue balance of $${borrower.amountDue} (${borrower.daysOverdue} days overdue).

I understand things can get tight sometimes. Would you be open to discussing a payment plan that works for your situation? We're here to help find a solution together.`,
      action: 'ASK_INFO',
    };
  }
}

/**
 * Check if Ollama is running and available
 */
export async function checkOllamaHealth(): Promise<boolean> {
  try {
    const response = await axios.get(`${OLLAMA_API_URL}/api/tags`, {
      timeout: 5000,
    });
    return response.status === 200;
  } catch (error) {
    console.error('Ollama health check failed:', error);
    return false;
  }
}
