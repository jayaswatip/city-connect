import crypto from 'crypto';

const GROQ_CHAT_COMPLETIONS_URL = 'https://api.groq.com/openai/v1/chat/completions';

export const groqChat = async (req, res) => {
  try {
    const { message } = req.body;

    if (!process.env.GROQ_API_KEY) {
      return res.status(500).json({
        success: false,
        message: 'GROQ_API_KEY is not configured on the server.',
      });
    }

    if (!message || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a message',
      });
    }

    const requestId = crypto.randomUUID();

    const groqResponse = await fetch(GROQ_CHAT_COMPLETIONS_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || 'llama-3.1-8b-instant',
        temperature: 0.4,
        messages: [
          {
            role: 'system',
            content:
              'You are CityConnect AI Assistant. Help users with city services like complaints, bills, emergencies, announcements, and jobs. Be concise and practical.',
          },
          { role: 'user', content: message },
        ],
      }),
    });

    const payload = await groqResponse.json().catch(() => null);

    if (!groqResponse.ok) {
      return res.status(502).json({
        success: false,
        message: payload?.error?.message || 'Groq request failed',
        error: payload || { status: groqResponse.status },
        requestId,
      });
    }

    const assistantMessage = payload?.choices?.[0]?.message?.content;

    if (!assistantMessage) {
      return res.status(502).json({
        success: false,
        message: 'Groq response was missing assistant content',
        error: payload,
        requestId,
      });
    }

    return res.json({
      success: true,
      data: {
        message: assistantMessage,
      },
      requestId,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Groq chatbot error',
      error: error.message,
    });
  }
};
