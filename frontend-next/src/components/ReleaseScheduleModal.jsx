'use client';
import React, { useState, useEffect } from 'react';
import { X, CalendarBlank, Clock, BookOpenText, Bell, BellRinging, Flame, Plus, Trash } from '@phosphor-icons/react';
import api, { getImageUrl } from '../api';

export default function ReleaseScheduleModal({ isOpen, onClose, onSelectBook, onRequireLogin, user, allBooks = [] }) {
  const [scheduleData, setScheduleData] = useState([]);
  const [currentDayId, setCurrentDayId] = useState(2);
  const [selectedDayId, setSelectedDayId] = useState(2);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  // Admin / Librarian quick add form
  const [showAddForm, setShowAddForm] = useState(false);
  const [newBookId, setNewBookId] = useState('');
  const [newChapterLabel, setNewChapterLabel] = useState('Chương Mới & Tập Tái Bản');
  const [newTime, setNewTime] = useState('10:00');
  const [newIsHot, setNewIsHot] = useState(true);

  const isStaff = user && (user.role === 'admin' || user.role === 'librarian');

  useEffect(() => {
    if (isOpen) {
      fetchSchedule();
      setFeedback('');
    }
  }, [isOpen]);

  const fetchSchedule = async (keepSelectedDay = false) => {
    try {
      setLoading(true);
      const res = await api.get('/schedule');
      setScheduleData(res.data.schedule || []);
      const todayId = res.data.current_day_id || 2;
      setCurrentDayId(todayId);
      if (!keepSelectedDay) setSelectedDayId(todayId);
    } catch (err) {
      console.error('Error fetching schedule:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSubscribe = async (scheduleId) => {
    if (!user) {
      if (onRequireLogin) {
        onRequireLogin('Vui lòng đăng nhập để bật chuông báo tập mới!');
      } else {
        setFeedback('Vui lòng đăng nhập để bật chuông báo tập mới!');
      }
      return;
    }
    try {
      const res = await api.post('/schedule', { action: 'subscribe', schedule_id: scheduleId });
      setFeedback(res.data.message || 'Đã cập nhật thông báo!');
      fetchSchedule(true);
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Lỗi khi đăng ký nhận thông báo.');
    }
  };

  const handleCreateSchedule = async (e) => {
    e.preventDefault();
    if (!newBookId) return;
    try {
      const res = await api.post('/schedule', {
        action: 'create',
        day_id: selectedDayId,
        book_id: Number(newBookId),
        chapter_label: newChapterLabel,
        release_time: newTime,
        is_hot: newIsHot,
      });
      setFeedback(res.data.message || 'Đã thêm lịch phát hành!');
      setShowAddForm(false);
      fetchSchedule(true);
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Không thể thêm lịch phát hành.');
    }
  };

  const handleDeleteSchedule = async (scheduleId) => {
    if (!window.confirm('Xóa mục này khỏi lịch phát hành trong tuần?')) return;
    try {
      const res = await api.post('/schedule', { action: 'delete', schedule_id: scheduleId });
      setFeedback(res.data.message || 'Đã xóa lịch!');
      fetchSchedule(true);
    } catch (err) {
      setFeedback('Lỗi khi xóa lịch.');
    }
  };

  if (!isOpen) return null;

  const activeDay = scheduleData.find((d) => d.day_id === selectedDayId) || scheduleData[0];

  return (
    <div role="dialog" aria-modal="true" onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl bg-[#0F172A] border border-blue-500/40 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-blue-950/60 via-slate-900 to-indigo-950/60 border-b border-slate-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600/30 border border-blue-500/40 flex items-center justify-center text-blue-400">
              <CalendarBlank className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-white text-base">Lịch Phát Hành Manga Trong Tuần</h3>
                <span className="text-[10px] font-bold text-emerald-300 bg-emerald-950/80 border border-emerald-500/40 px-2 py-0.5 rounded-full">
                  Live DB
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Bấm chuông để nhận thông báo tự động khi tập mới lên kệ
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isStaff && (
              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Thêm Lịch
              </button>
            )}
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer"
             aria-label="Đóng">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Days Tabs */}
        <div className="p-3 bg-[#131B2E] border-b border-slate-800 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {scheduleData.map((day) => {
            const isToday = day.day_id === currentDayId;
            const isSelected = day.day_id === selectedDayId;

            return (
              <button
                key={day.day_id}
                onClick={() => setSelectedDayId(day.day_id)}
                className={`flex-1 min-w-[74px] py-2 px-2 rounded-xl text-center text-xs font-bold transition-all relative border cursor-pointer ${
                  isSelected
                    ? 'bg-blue-600 text-white border-blue-500 shadow-md'
                    : isToday
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30'
                    : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <div>{day.day_name}</div>
                {isToday && (
                  <span className={`text-[9px] font-semibold block ${isSelected ? 'text-amber-200' : 'text-amber-300 opacity-90'}`}>
                    Hôm nay
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {feedback && (
          <div className="mx-6 mt-3 px-4 py-2 rounded-xl bg-blue-950/70 border border-blue-500/40 text-blue-200 text-xs font-semibold flex items-center justify-between">
            <span>{feedback}</span>
            <button onClick={() => setFeedback('')} className="text-[11px] text-blue-400 hover:underline cursor-pointer">Đóng</button>
          </div>
        )}

        {/* Admin / Librarian Quick Create Form */}
        {isStaff && showAddForm && (
          <form onSubmit={handleCreateSchedule} className="mx-6 mt-3 p-4 rounded-2xl bg-[#131B2E] border border-amber-500/40 space-y-3 text-xs">
            <div className="font-bold text-amber-300">
              Thêm lịch phát hành cho {activeDay?.day_name}:
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <select
                required
                value={newBookId}
                onChange={(e) => setNewBookId(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-100"
              >
                <option value="">-- Chọn bộ Manga --</option>
                {allBooks.map((b) => (
                  <option key={b.id} value={b.id}>{b.title}</option>
                ))}
              </select>
              <input
                type="text"
                required
                value={newChapterLabel}
                onChange={(e) => setNewChapterLabel(e.target.value)}
                placeholder="Nhãn tập / chương mới"
                className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-100"
              />
              <div className="flex items-center gap-2">
                <input
                  type="time"
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  className="px-2.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 flex-1"
                />
                <label className="flex items-center gap-1 text-rose-300 font-bold cursor-pointer">
                  <input type="checkbox" checked={newIsHot} onChange={(e) => setNewIsHot(e.target.checked)} />
                  HOT
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowAddForm(false)} className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 cursor-pointer">
                Hủy
              </button>
              <button type="submit" className="px-4 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold cursor-pointer">
                Lưu Lịch
              </button>
            </div>
          </form>
        )}

        {/* Mangas list */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          {loading ? (
            <div className="py-16 text-center text-slate-400 text-xs">
              <div className="animate-spin w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-2" />
              Đang tải lịch phát hành...
            </div>
          ) : !activeDay || !activeDay.mangas || activeDay.mangas.length === 0 ? (
            <div className="py-16 text-center text-slate-400 text-xs">
              Chưa có lịch phát hành cho ngày này.
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-400 px-1">
                <span>
                  Chủ đề ngày: <strong className="text-white">{activeDay.badge}</strong>
                </span>
                <span>{activeDay.mangas.length} tác phẩm lên kệ</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {activeDay.mangas.map((m) => (
                  <div
                    key={m.schedule_id || m.id}
                    className="p-3.5 rounded-2xl bg-[#131B2E] border border-slate-700/80 hover:border-blue-500/60 transition-all flex items-center gap-3.5 shadow-md group relative"
                  >
                    <img
                      src={getImageUrl(m.cover)}
                      alt={m.title}
                      className="w-14 h-20 object-cover rounded-xl border border-slate-700 shadow-md shrink-0"
                    />

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between gap-1">
                        <div className="flex items-center gap-1.5">
                          {m.hot && (
                            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-rose-950 text-rose-300 border border-rose-600/40 flex items-center gap-0.5">
                              <Flame className="w-2.5 h-2.5" /> HOT
                            </span>
                          )}
                          <span className="text-[10px] text-slate-400 flex items-center gap-1 font-mono">
                            <Clock className="w-3 h-3 text-blue-400" /> {m.time}
                          </span>
                        </div>

                        {isStaff && m.schedule_id && (
                          <button
                            onClick={() => handleDeleteSchedule(m.schedule_id)}
                            className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-slate-800 cursor-pointer"
                            title="Xóa lịch này"
                          >
                            <Trash className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <h4 className="font-bold text-white text-xs truncate group-hover:text-blue-400 transition-colors">
                        {m.title}
                      </h4>
                      <p className="text-[11px] text-slate-400 truncate">{m.chapter}</p>

                      <div className="pt-1 flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            onClose();
                            if (onSelectBook) onSelectBook(m);
                          }}
                          className="px-2.5 py-1 bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white border border-blue-500/40 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer"
                        >
                          <BookOpenText className="w-3 h-3" /> Đọc / Mượn
                        </button>

                        {m.schedule_id && (
                          <button
                            onClick={() => handleToggleSubscribe(m.schedule_id)}
                            className={`px-2 py-1 rounded-lg text-[10px] font-bold border flex items-center gap-1 transition-all cursor-pointer ${
                              m.is_subscribed
                                ? 'bg-amber-500/20 text-amber-300 border-amber-400/50'
                                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                            }`}
                            title="Bật chuông báo khi ra mắt"
                          >
                            {m.is_subscribed ? (
                              <>
                                <BellRinging className="w-3 h-3 text-amber-400" /> Đã Bật Báo
                              </>
                            ) : (
                              <>
                                <Bell className="w-3 h-3" /> Báo Tôi
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
