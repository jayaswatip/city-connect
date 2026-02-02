import React, { useState, useRef, useEffect } from 'react';
import { Container, Form, Button } from 'react-bootstrap';
import axios from 'axios';
import { motion } from 'framer-motion';

const GroqChatbot = () => {
  const [messages, setMessages] = useState([
    {
      type: 'bot',
      text: 'Hello! I am your CityConnect AI Assistant (Groq). Ask me anything about city services.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = { type: 'user', text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await axios.post(`${API_URL}/groqchat/chat`, {
        message: userMessage.text,
      });

      const botMessage = {
        type: 'bot',
        text: response.data.data.message,
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      const errorMessage = {
        type: 'bot',
        text: error.response?.data?.message || 'System Error: Unable to process request. Please try again.',
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="py-5" style={{ maxWidth: '900px' }}>
      <div className="text-center mb-4">
        <div
          className="mx-auto rounded-circle bg-info bg-opacity-10 d-flex align-items-center justify-content-center mb-3 text-info"
          style={{ width: '64px', height: '64px' }}
        >
          <i className="bi bi-stars fs-2"></i>
        </div>
        <h2 className="fw-bold display-6">Groq AI Assistant</h2>
        <p className="text-muted">Powered by Groq API</p>
      </div>

      <div className="bg-white rounded-4 shadow-lg border overflow-hidden d-flex flex-column" style={{ height: '70vh' }}>
        <div className="flex-grow-1 p-4 overflow-auto" style={{ backgroundColor: '#f8fafc' }}>
          {messages.map((msg, index) => (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              key={index}
              className={`d-flex mb-3 ${msg.type === 'user' ? 'justify-content-end' : 'justify-content-start'}`}
            >
              {msg.type === 'bot' && (
                <div
                  className="me-2 rounded-circle bg-info text-white d-flex align-items-center justify-content-center shadow-sm"
                  style={{ width: '32px', height: '32px' }}
                >
                  <i className="bi bi-stars small"></i>
                </div>
              )}

              <div
                className={`p-3 rounded-4 shadow-sm ${msg.type === 'user' ? 'bg-primary text-white rounded-tr-none' : 'bg-white text-dark border rounded-tl-none'}`}
                style={{ maxWidth: '80%' }}
              >
                {msg.text}
              </div>

              {msg.type === 'user' && (
                <div
                  className="ms-2 rounded-circle bg-dark text-white d-flex align-items-center justify-content-center shadow-sm"
                  style={{ width: '32px', height: '32px' }}
                >
                  <i className="bi bi-person small"></i>
                </div>
              )}
            </motion.div>
          ))}

          {loading && (
            <div className="d-flex align-items-center gap-2 text-muted font-mono small ms-5">
              <span className="spinner-border spinner-border-sm"></span> Thinking...
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 bg-white border-top">
          <Form onSubmit={handleSend} className="d-flex gap-2">
            <Form.Control
              type="text"
              placeholder="Ask a question..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              className="rounded-pill py-3 px-4 border-light bg-light"
            />
            <Button
              type="submit"
              variant="info"
              className="rounded-circle d-flex align-items-center justify-content-center"
              style={{ width: '54px', height: '54px' }}
              disabled={loading || !input.trim()}
            >
              <i className="bi bi-send-fill"></i>
            </Button>
          </Form>
        </div>
      </div>
    </Container>
  );
};

export default GroqChatbot;
