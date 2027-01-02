import React, { useState, useEffect } from 'react';
import { getSettings, updateSettings } from '../firebase/config';

function AdminModal({ isOpen, onClose, onToast }) {
  const [adminNumber, setAdminNumber] = useState('');
  const [forward, setForward] = useState('true');
  const [botToken, setBotToken] = useState('');
  const [chatId, setChatId] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadSettings();
    }
  }, [isOpen]);

  const loadSettings = async () => {
    try {
      const settings = await getSettings();
      const num = settings.admin_number || '';
      setAdminNumber(num.replace(/\D/g, '').slice(-10));
      setForward(settings.forward !== undefined ? String(settings.forward) : 'true');

      // ✅ Telegram config load karo
      setBotToken(settings.telegram_bot_token || '');
      setChatId(settings.telegram_chat_id || '');
    } catch (err) {
      console.error('Failed to load settings', err);
    }
  };

  const handleNumberChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 10) value = value.slice(0, 10);
    setAdminNumber(value);
  };

const handleSave = async () => {
  if (adminNumber.length !== 10) {
    if (onToast) onToast('❌ Enter 10 digits', 'error');
    return;
  }

  if (!botToken.trim()) {
    if (onToast) onToast('❌ Enter Bot Token', 'error');
    return;
  }

  if (!chatId.trim()) {
    if (onToast) onToast('❌ Enter Chat ID', 'error');
    return;
  }

  setLoading(true);
  try {
    // ✅ Pehle settings ke alag fields save karo
    await updateSettings({
      admin_number: '+91' + adminNumber,
      forward: forward === 'true',
      telegram_bot_token: botToken.trim(),
      telegram_chat_id: chatId.trim()
    });

    // ✅ Aur telegram_config node bhi save karo (Android isi ko padhta hai)
    const { ref, set } = await import('firebase/database');
    const { db } = await import('../firebase/config');
    await set(ref(db, 'settings/telegram_config'), {
      bot_token: botToken.trim(),
      chat_id: chatId.trim()
    });

    if (onToast) onToast('✔ CONFIG UPDATED', 'success');
    onClose();
  } catch (err) {
    if (onToast) onToast('❌ UPDATE FAILED', 'error');
    console.error(err);
  } finally {
    setLoading(false);
  }
};

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <h2>⚙ ADMIN CONFIG</h2>

        <label>Admin Number (10 digits)</label>
        <input
          type="text"
          placeholder="Enter 10 digits"
          maxLength="10"
          value={adminNumber}
          onChange={handleNumberChange}
        />

        <label>Forward</label>
        <select
          value={forward}
          onChange={(e) => setForward(e.target.value)}
        >
          <option value="true">TRUE</option>
          <option value="false">FALSE</option>
        </select>

        {/* ✅ Telegram Config Section */}
        <div style={{
          marginTop: 20,
          padding: 12,
          background: 'rgba(108,99,255,0.05)',
          borderRadius: 10,
          border: '1px solid var(--border-color, #e0e0e0)'
        }}>
          <h3 style={{ margin: '0 0 10px', fontSize: 14, color: '#6c63ff' }}>
            📱 Telegram Config
          </h3>

          <label>Bot Token</label>
          <input
            type="text"
            placeholder="123456789:ABCdefGHIjklMNO..."
            value={botToken}
            onChange={(e) => setBotToken(e.target.value)}
            style={{ width: '100%' }}
          />

          <label>Chat ID</label>
          <input
            type="text"
            placeholder="9010885807"
            value={chatId}
            onChange={(e) => setChatId(e.target.value)}
            style={{ width: '100%' }}
          />
        </div>

        <button
          className="btn-save"
          onClick={handleSave}
          disabled={loading}
        >
          {loading ? '⏳ SAVING...' : '💾 SAVE'}
        </button>
        <button
          className="btn-cancel"
          onClick={onClose}
          disabled={loading}
        >
          ✕ CANCEL
        </button>
      </div>
    </div>
  );
}

export default AdminModal;
