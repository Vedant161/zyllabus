import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Mic, MicOff, Save, Wand2, Sparkles, FileText, Share2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const VoiceNote = () => {
  const { user } = useContext(AuthContext);
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [aiNote, setAiNote] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Web Speech API
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = SpeechRecognition ? new SpeechRecognition() : null;

  if (recognition) {
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      let current = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        current += event.results[i][0].transcript;
      }
      setTranscript(current);
    };
  }

  const toggleRecording = () => {
    if (!recognition) return alert("Speech recognition not supported in this browser.");
    
    if (isRecording) {
      recognition.stop();
      setIsRecording(false);
    } else {
      recognition.start();
      setIsRecording(true);
    }
  };

  const generateAINote = async () => {
    if (!transcript.trim()) return;
    setLoading(true);
    try {
      const { data } = await axios.post('http://localhost:5000/api/ai/voice-to-note', {
        transcript
      }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setAiNote(data.note);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ padding: '4rem 2rem', maxWidth: '1000px' }}>
      <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
        <h1 style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', marginBottom: '1rem' }}>
          <Mic size={40} color="var(--primary-color)" /> Voice-to-Note Assistant
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>Record lectures in real-time and let AI generate structured study material.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        
        {/* Recording Panel */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0 }}>Live Transcript</h3>
            <button 
              onClick={toggleRecording}
              style={{ 
                background: isRecording ? '#ef4444' : 'var(--primary-color)', 
                color: '#fff', 
                border: 'none', 
                padding: '0.75rem 1.5rem', 
                borderRadius: '12px', 
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontWeight: 'bold'
              }}
            >
              {isRecording ? <MicOff size={18} /> : <Mic size={18} />}
              {isRecording ? 'Stop Recording' : 'Start Recording'}
            </button>
          </div>
          
          <div style={{ 
            flex: 1, 
            background: 'var(--bg-main)', 
            borderRadius: '16px', 
            padding: '1.5rem', 
            minHeight: '300px', 
            maxHeight: '400px',
            overflowY: 'auto',
            border: `2px ${isRecording ? 'dashed var(--primary-color)' : 'solid var(--border-color)'}`,
            fontSize: '1rem',
            lineHeight: 1.6,
            color: 'var(--text-secondary)'
          }} className="custom-scrollbar">
            {transcript || "Speak something to begin..."}
            {isRecording && <motion.span animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1.5 }}> _</motion.span>}
          </div>

          <button 
            onClick={generateAINote}
            disabled={!transcript || loading}
            style={{ width: '100%', background: 'linear-gradient(135deg, var(--primary-color), #8b5cf6)', color: '#fff', border: 'none', padding: '1.1rem', borderRadius: '14px', fontWeight: '850', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem' }}
          >
            {loading ? <div className="btn-loader"></div> : <><Wand2 size={20} /> Generate AI Note</>}
          </button>
        </div>

        {/* AI Result Panel */}
        <div className="card" style={{ background: 'var(--bg-glass-strong)', border: '1px solid var(--primary-color)', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Sparkles size={20} color="#f59e0b" /> Structured Result
            </h3>
            {aiNote && (
              <button style={{ background: 'transparent', border: 'none', color: 'var(--primary-color)', fontWeight: 'bold', cursor: 'pointer' }}>
                <Save size={18} />
              </button>
            )}
          </div>

          <div style={{ 
            flex: 1, 
            background: 'rgba(255,255,255,0.03)', 
            borderRadius: '16px', 
            padding: '1.5rem', 
            minHeight: '350px',
            color: 'var(--text-primary)',
            fontSize: '1rem',
            lineHeight: 1.6,
            whiteSpace: 'pre-wrap'
          }} className="custom-scrollbar">
            {aiNote || "Generated notes will appear here after analysis."}
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <button disabled={!aiNote} className="btn btn-secondary" style={{ flex: 1 }}><FileText size={18} /> Export PDF</button>
            <button disabled={!aiNote} className="btn btn-secondary" style={{ flex: 1 }}><Share2 size={18} /> Share Note</button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default VoiceNote;
