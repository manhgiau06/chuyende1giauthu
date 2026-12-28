'use client';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { X, ChatCircle, Plus, PaperPlaneTilt, Users, GearSix, Lock, LockOpen, Shield, Globe, Key, PushPin, Trash, SpeakerHigh, SpeakerSlash, Eye, UserPlus, UserMinus, MagnifyingGlass, Crown, Check, WarningCircle, ArrowsClockwise, CaretLeft, User, BookOpenText } from '@phosphor-icons/react';
import api, { getImageUrl } from '../api';
import AvatarFrame from './AvatarFrame';
import PublicUserProfileModal from './PublicUserProfileModal';

const ROOM_ICONS = ['CT', 'TB', 'NB', 'QT', 'SC', 'HT', 'KT', 'MG', 'LT', 'HD'];

const ROOM_TYPE_META = {
  public: {
    label: 'Công khai',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
    desc: 'Mọi tài khoản đều thấy và tham gia nhóm',
    Icon: Globe,
  },
  staff_only: {
    label: 'Nội bộ Staff',
    badge: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
    desc: 'Chỉ Quản trị viên & Thủ thư nhìn thấy và tham gia',
    Icon: Shield,
  },
  private: {
    label: 'Riêng tư',
    badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    desc: 'Chỉ các thành viên được Admin/Thủ thư thêm mới thấy',
    Icon: Key,
  },
  direct: {
    label: 'Tin nhắn riêng',
    badge: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/40',
    desc: 'Trò chuyện riêng tư 1-1 giữa 2 người dùng',
    Icon: ChatCircle,
  },
};

const WHO_SEND_LABELS = {
  all_members: 'Mọi thành viên được chat',
  staff_only: 'Chỉ Thủ thư & Admin gửi tin',
  moderators_only: 'Chỉ Chủ nhóm & Phó nhóm gửi tin',
};

function formatTime(dt) {
  if (!dt) return '';
  try {
    const d = new Date(dt);
    return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) +
      ' · ' +
      d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
  } catch {
    return '';
  }
}

export default function ChatGroupsModal({
  isOpen,
  onClose,
  user,
  allBooks = [],
  onSelectBook,
  onOpenFlipbook,
  onUpdateUser,
}) {
  const [rooms, setRooms] = useState([]);
  const [canCreateRoom, setCanCreateRoom] = useState(false);
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [roomSearch, setRoomSearch] = useState('');
  const [roomTypeFilter, setRoomTypeFilter] = useState('all');

  const [activeRoom, setActiveRoom] = useState(null);
  const [myPerms, setMyPerms] = useState(null);
  const [messages, setMessages] = useState([]);
  const [pinnedMessages, setPinnedMessages] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(false);
  const [loadingMsgs, setLoadingMsgs] = useState(false);

  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [toast, setToast] = useState(null); // { type: 'success' | 'error', text }

  // Attach Manga Card (B1) state
  const [isBookPickerOpen, setIsBookPickerOpen] = useState(false);
  const [bookPickerQuery, setBookPickerQuery] = useState('');
  const [attachedBook, setAttachedBook] = useState(null);
  const [fallbackBooks, setFallbackBooks] = useState([]);

  const pickerBooksSource = allBooks && allBooks.length > 0 ? allBooks : fallbackBooks;
  const filteredPickerBooks = pickerBooksSource
    .filter((b) => {
      const q = bookPickerQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        String(b.title || '').toLowerCase().includes(q) ||
        String(b.author || '').toLowerCase().includes(q)
      );
    })
    .slice(0, 12);

  useEffect(() => {
    if (isBookPickerOpen && (!allBooks || allBooks.length === 0) && fallbackBooks.length === 0) {
      api
        .get('/books', { params: { per_page: 40 } })
        .then((res) => setFallbackBooks(res.data?.data || []))
        .catch(() => {});
    }
  }, [isBookPickerOpen, allBooks, fallbackBooks.length]);

  // Sub-modals: 'none' | 'create' | 'edit' | 'members'
  const [subPanel, setSubPanel] = useState('none');
  const [allUsers, setAllUsers] = useState([]);
  const [roomForm, setRoomForm] = useState({
    name: '',
    description: '',
    icon: 'CT',
    room_type: 'public',
    who_can_send: 'all_members',
    is_locked: false,
    member_ids: [],
  });
  const [savingForm, setSavingForm] = useState(false);

  // Members management state
  const [members, setMembers] = useState([]);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [addMemberUserId, setAddMemberUserId] = useState('');
  const [addMemberRole, setAddMemberRole] = useState('member');
  const [addMemberCanSend, setAddMemberCanSend] = useState(true);
  const [memberSearch, setMemberSearch] = useState('');
  const [profileUserId, setProfileUserId] = useState(null);
  const [startingDm, setStartingDm] = useState(false);

  const messagesEndRef = useRef(null);
  const prevMsgCountRef = useRef(0);
  const messageInputRef = useRef(null);

  const isStaff = Boolean(user && ['admin', 'librarian'].includes(user.role));

  const showNotice = useCallback((text, type = 'success') => {
    setToast({ text, type });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  }, []);

  const fetchRooms = useCallback(
    async (silent = false) => {
      if (!silent) setLoadingRooms(true);
      try {
        const res = await api.get('/chat/rooms');
        const list = res.data.rooms || [];
        setRooms(list);
        setCanCreateRoom(Boolean(res.data.can_create_room));
        setSelectedRoomId((prev) => {
          if (prev && list.some((r) => r.id === prev)) return prev;
          return list[0]?.id || null;
        });
      } catch (err) {
        if (!silent) showNotice(err.response?.data?.message || 'Lỗi tải danh sách nhóm chat.', 'error');
      } finally {
        if (!silent) setLoadingRooms(false);
      }
    },
    [showNotice]
  );

  const fetchMessages = useCallback(async (roomId, silent = false) => {
    if (!roomId) return;
    if (!silent) setLoadingMsgs(true);
    try {
      const res = await api.get(`/chat/rooms/${roomId}/messages`);
      setActiveRoom(res.data.room || null);
      setMyPerms(res.data.my_permissions || null);
      setMessages(res.data.messages || []);
      setPinnedMessages(res.data.pinned_messages || []);
    } catch (err) {
      if (!silent) {
        showNotice(err.response?.data?.message || 'Không thể tải tin nhắn của nhóm này.', 'error');
      }
    } finally {
      if (!silent) setLoadingMsgs(false);
    }
  }, [showNotice]);

  const fetchMembers = useCallback(async (roomId) => {
    if (!roomId) return;
    setLoadingMembers(true);
    try {
      const res = await api.get(`/chat/rooms/${roomId}/members`);
      setMembers(res.data.members || []);
      setAvailableUsers(res.data.available_users || []);
      if (res.data.my_permissions) setMyPerms(res.data.my_permissions);
    } catch (err) {
      showNotice(err.response?.data?.message || 'Lỗi tải danh sách thành viên.', 'error');
    } finally {
      setLoadingMembers(false);
    }
  }, [showNotice]);

  useEffect(() => {
    if (isOpen && user) {
      fetchRooms();
      setSubPanel('none');
      setToast(null);
    }
  }, [isOpen, user, fetchRooms]);

  useEffect(() => {
    if (isOpen && selectedRoomId) {
      prevMsgCountRef.current = 0;
      fetchMessages(selectedRoomId, false);
    }
  }, [isOpen, selectedRoomId, fetchMessages]);

  // Smart visibility-aware polling (pauses when tab is hidden; room list refreshed every 3rd tick)
  useEffect(() => {
    if (!isOpen || !selectedRoomId) return;
    let tick = 0;
    const poll = () => {
      if (typeof document !== 'undefined' && document.hidden) return;
      tick += 1;
      fetchMessages(selectedRoomId, true);
      if (tick % 3 === 0) fetchRooms(true);
    };
    const timer = setInterval(poll, 4000);
    const onVisChange = () => {
      if (typeof document !== 'undefined' && !document.hidden) {
        fetchMessages(selectedRoomId, true);
        fetchRooms(true);
      }
    };
    document.addEventListener('visibilitychange', onVisChange);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisChange);
    };
  }, [isOpen, selectedRoomId, fetchMessages, fetchRooms]);

  // Auto-scroll on new messages
  useEffect(() => {
    if (messages.length > prevMsgCountRef.current) {
      messagesEndRef.current?.scrollIntoView({ behavior: prevMsgCountRef.current === 0 ? 'auto' : 'smooth' });
    }
    prevMsgCountRef.current = messages.length;
  }, [messages.length]);

  const handleSendMessage = async (e) => {
    if (e) e.preventDefault();
    const content = draft.trim();
    if ((!content && !attachedBook) || !selectedRoomId || sending) return;
    setSending(true);
    try {
      const payload = { content };
      if (attachedBook?.id) {
        payload.attached_book_id = attachedBook.id;
      }
      const res = await api.post(`/chat/rooms/${selectedRoomId}/messages`, payload);
      setDraft('');
      setAttachedBook(null);
      setIsBookPickerOpen(false);
      setBookPickerQuery('');
      if (res.data.message_item) {
        setMessages((prev) => [...prev, res.data.message_item]);
      }
      fetchRooms(true);
    } catch (err) {
      showNotice(err.response?.data?.message || 'Không thể gửi tin nhắn.', 'error');
      fetchMessages(selectedRoomId, true);
    } finally {
      setSending(false);
    }
  };

  const handleTogglePin = async (msgId) => {
    try {
      const res = await api.patch(`/chat/rooms/${selectedRoomId}/messages`, {
        action: 'toggle_pin',
        message_id: msgId,
      });
      showNotice(res.data.message || 'Đã cập nhật ghim tin nhắn!');
      fetchMessages(selectedRoomId, true);
    } catch (err) {
      showNotice(err.response?.data?.message || 'Không thể ghim tin nhắn.', 'error');
    }
  };

  const handleDeleteMessage = async (msgId) => {
    if (!window.confirm('Bạn có chắc muốn xóa tin nhắn này?')) return;
    try {
      await api.patch(`/chat/rooms/${selectedRoomId}/messages`, {
        action: 'delete',
        message_id: msgId,
      });
      setMessages((prev) => prev.filter((m) => m.id !== msgId));
      setPinnedMessages((prev) => prev.filter((m) => m.id !== msgId));
      showNotice('Đã xóa tin nhắn.');
      fetchRooms(true);
    } catch (err) {
      showNotice(err.response?.data?.message || 'Không thể xóa tin nhắn.', 'error');
    }
  };

  const openCreatePanel = async () => {
    setRoomForm({
      name: '',
      description: '',
      icon: 'CT',
      room_type: 'public',
      who_can_send: 'all_members',
      is_locked: false,
      member_ids: [],
    });
    setSubPanel('create');
    setMobileShowChat(true);
    try {
      const res = await api.get('/chat/users');
      setAllUsers(res.data.users || []);
    } catch {}
  };

  const openEditPanel = () => {
    if (!activeRoom) return;
    setRoomForm({
      name: activeRoom.name || '',
      description: activeRoom.description || '',
      icon: activeRoom.icon || 'CT',
      room_type: activeRoom.room_type || 'public',
      who_can_send: activeRoom.who_can_send || 'all_members',
      is_locked: Boolean(activeRoom.is_locked),
      member_ids: [],
    });
    setSubPanel('edit');
  };

  const openMembersPanel = () => {
    if (!selectedRoomId) return;
    setSubPanel('members');
    setAddMemberUserId('');
    setAddMemberRole('member');
    setAddMemberCanSend(true);
    setMemberSearch('');
    fetchMembers(selectedRoomId);
  };

  const handleSaveRoom = async (e) => {
    e.preventDefault();
    if (!roomForm.name.trim()) {
      showNotice('Vui lòng nhập tên nhóm chat.', 'error');
      return;
    }
    setSavingForm(true);
    try {
      if (subPanel === 'create') {
        const res = await api.post('/chat/rooms', roomForm);
        showNotice(res.data.message || 'Đã tạo nhóm chat mới!');
        setSubPanel('none');
        await fetchRooms(true);
        if (res.data.room?.id) setSelectedRoomId(res.data.room.id);
      } else if (subPanel === 'edit' && activeRoom) {
        const res = await api.put(`/chat/rooms/${activeRoom.id}`, roomForm);
        showNotice(res.data.message || 'Đã cập nhật nhóm chat!');
        setSubPanel('none');
        await fetchRooms(true);
        await fetchMessages(activeRoom.id, true);
      }
    } catch (err) {
      showNotice(err.response?.data?.message || 'Lỗi lưu thông tin nhóm.', 'error');
    } finally {
      setSavingForm(false);
    }
  };

  const handleQuickToggleLock = async () => {
    if (!activeRoom) return;
    try {
      const nextLock = !activeRoom.is_locked;
      await api.put(`/chat/rooms/${activeRoom.id}`, { is_locked: nextLock });
      showNotice(nextLock ? 'Đã tạm khóa gửi tin nhắn trong nhóm!' : 'Đã mở khóa gửi tin nhắn cho nhóm!');
      fetchRooms(true);
      fetchMessages(activeRoom.id, true);
    } catch (err) {
      showNotice(err.response?.data?.message || 'Không thể khóa/mở khóa nhóm.', 'error');
    }
  };

  const handleDeleteRoom = async () => {
    if (!activeRoom) return;
    if (!window.confirm(`Xóa vĩnh viễn nhóm chat "${activeRoom.name}" cùng toàn bộ tin nhắn?`)) return;
    try {
      const res = await api.delete(`/chat/rooms/${activeRoom.id}`);
      showNotice(res.data.message || 'Đã xóa nhóm chat!');
      setActiveRoom(null);
      setSelectedRoomId(null);
      setSubPanel('none');
      await fetchRooms(false);
    } catch (err) {
      showNotice(err.response?.data?.message || 'Không thể xóa nhóm chat.', 'error');
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!addMemberUserId || !selectedRoomId) return;
    try {
      const res = await api.post(`/chat/rooms/${selectedRoomId}/members`, {
        action: 'add',
        user_id: Number(addMemberUserId),
        member_role: addMemberRole,
        can_send: addMemberCanSend,
      });
      showNotice(res.data.message || 'Đã thêm thành viên!');
      setAddMemberUserId('');
      fetchMembers(selectedRoomId);
      fetchRooms(true);
    } catch (err) {
      showNotice(err.response?.data?.message || 'Không thể thêm thành viên.', 'error');
    }
  };

  const handleUpdateMemberPerm = async (targetUserId, updates) => {
    try {
      const res = await api.post(`/chat/rooms/${selectedRoomId}/members`, {
        action: 'update_permission',
        user_id: targetUserId,
        ...updates,
      });
      showNotice(res.data.message || 'Đã cập nhật quyền thành viên!');
      fetchMembers(selectedRoomId);
      fetchMessages(selectedRoomId, true);
    } catch (err) {
      showNotice(err.response?.data?.message || 'Không thể cập nhật phân quyền.', 'error');
    }
  };

  const handleRemoveMember = async (m) => {
    if (!window.confirm(`Mời ${m.name} ra khỏi nhóm "${activeRoom?.name}"?`)) return;
    try {
      const res = await api.post(`/chat/rooms/${selectedRoomId}/members`, {
        action: 'remove',
        user_id: m.user_id,
      });
      showNotice(res.data.message || 'Đã mời thành viên ra khỏi nhóm.');
      fetchMembers(selectedRoomId);
      fetchRooms(true);
    } catch (err) {
      showNotice(err.response?.data?.message || 'Không thể xóa thành viên.', 'error');
    }
  };

  const handleStartDirectMessage = async (targetUserId, targetName = '') => {
    if (!targetUserId || Number(targetUserId) === Number(user?.id) || startingDm) return;
    setStartingDm(true);
    try {
      const res = await api.post('/chat/direct', { target_user_id: Number(targetUserId) });
      const dmRoom = res.data?.room;
      if (dmRoom?.id) {
        setProfileUserId(null);
        setSubPanel('none');
        if (roomTypeFilter !== 'all' && roomTypeFilter !== 'direct') {
          setRoomTypeFilter('all');
        }
        setRooms((prev) => {
          const exists = prev.some((r) => r.id === dmRoom.id);
          return exists ? prev.map((r) => (r.id === dmRoom.id ? { ...r, ...dmRoom } : r)) : [dmRoom, ...prev];
        });
        setSelectedRoomId(dmRoom.id);
        setMobileShowChat(true);
        await fetchMessages(dmRoom.id);
        fetchRooms(true);
        showNotice(res.data?.message || `Đã mở hộp thư riêng với ${targetName || dmRoom.name}`);
        setTimeout(() => messageInputRef.current?.focus(), 120);
      }
    } catch (err) {
      showNotice(err.response?.data?.message || 'Không thể mở tin nhắn riêng lúc này.', 'error');
    } finally {
      setStartingDm(false);
    }
  };

  if (!isOpen) return null;

  const filteredRooms = rooms.filter((r) => {
    const matchType = roomTypeFilter === 'all' || r.room_type === roomTypeFilter;
    const kw = roomSearch.trim().toLowerCase();
    const matchKw =
      !kw ||
      r.name.toLowerCase().includes(kw) ||
      (r.description || '').toLowerCase().includes(kw);
    return matchType && matchKw;
  });

  const filteredMembers = members.filter((m) => {
    const kw = memberSearch.trim().toLowerCase();
    if (!kw) return true;
    return (
      m.name.toLowerCase().includes(kw) ||
      m.email.toLowerCase().includes(kw) ||
      m.role.toLowerCase().includes(kw)
    );
  });

  const roleBadge = (sysRole, memberRole) => {
    const tags = [];
    if (sysRole === 'admin') {
      tags.push(
        <span key="sys" className="text-[9px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40 font-black">
          ADMIN
        </span>
      );
    } else if (sysRole === 'librarian') {
      tags.push(
        <span key="sys" className="text-[9px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 font-black">
          THỦ THƯ
        </span>
      );
    }
    if (memberRole === 'owner') {
      tags.push(
        <span key="mem" className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold">
          Chủ nhóm
        </span>
      );
    } else if (memberRole === 'moderator') {
      tags.push(
        <span key="mem" className="text-[9px] px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/40 font-bold">
          Phó nhóm
        </span>
      );
    }
    return tags;
  };

  return (
    <div role="dialog" aria-modal="true" onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }} className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div
        className="relative w-full max-w-6xl h-[100dvh] sm:h-[88vh] bg-[#0F172A] border-0 sm:border border-slate-700/90 rounded-none sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col text-slate-100"
      >
        {/* TOP BAR */}
        <div className="px-3.5 sm:px-5 py-3 bg-gradient-to-r from-[#0B1120] via-[#131B2E] to-indigo-950/50 border-b border-slate-800 flex items-center justify-between gap-2 sm:gap-3 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/25 shrink-0">
              <ChatCircle className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-lg font-extrabold text-white flex items-center gap-2 truncate">
                <span className="truncate">Nhóm Chat Thư Viện</span>
                {isStaff && (
                  <span className="hidden md:inline text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold shrink-0">
                    Quyền Tạo & Phân Quyền Nhóm
                  </span>
                )}
              </h2>
              <p className="text-[10px] sm:text-[11px] text-slate-400 truncate">
                Giao lưu độc giả, kênh thông báo & nhóm nghiệp vụ nội bộ
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {canCreateRoom && (
              <button
                onClick={openCreatePanel}
                className="px-2.5 sm:px-3.5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-extrabold flex items-center gap-1 sm:gap-1.5 shadow-md cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden xs:inline">Tạo Nhóm</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              title="Đóng nhóm chat"
             aria-label="Đóng nhóm chat">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* TOAST BANNER */}
        {toast && (
          <div
            className={`px-5 py-2 text-xs font-bold flex items-center justify-between border-b shrink-0 ${
              toast.type === 'error'
                ? 'bg-rose-950/80 text-rose-200 border-rose-500/40'
                : 'bg-emerald-950/80 text-emerald-200 border-emerald-500/40'
            }`}
          >
            <div className="flex items-center gap-2">
              {toast.type === 'error' ? <WarningCircle className="w-4 h-4 text-rose-400" /> : <Check className="w-4 h-4 text-emerald-400" />}
              <span>{toast.text}</span>
            </div>
            <button onClick={() => setToast(null)} className="text-[10px] underline cursor-pointer">
              Ẩn
            </button>
          </div>
        )}

        {/* MAIN 2-COLUMN BODY (Mobile Master-Detail / Desktop 2-Column) */}
        <div className="flex-1 min-h-0 flex overflow-hidden">
          {/* LEFT COLUMN: ROOMS SIDEBAR */}
          <div className={`${mobileShowChat ? 'hidden sm:flex' : 'flex'} w-full sm:w-80 lg:w-84 border-r border-slate-800 bg-[#0B1120] flex-col shrink-0`}>
            <div className="p-3 border-b border-slate-800 space-y-2">
              <div className="relative">
                <MagnifyingGlass className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={roomSearch}
                  onChange={(e) => setRoomSearch(e.target.value)}
                  placeholder="Tìm tên nhóm chat..."
                  className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-700/80 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                {[
                  { id: 'all', label: 'Tất cả' },
                  { id: 'direct', label: 'Tin nhắn riêng' },
                  { id: 'public', label: 'Công khai' },
                  ...(isStaff ? [{ id: 'staff_only', label: 'Nội bộ' }] : []),
                  { id: 'private', label: 'Riêng tư' },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setRoomTypeFilter(f.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap cursor-pointer transition-colors ${
                      roomTypeFilter === f.id
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-800/80 text-slate-400 hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
              {loadingRooms ? (
                <div className="py-12 text-center text-xs text-slate-400 flex flex-col items-center gap-2">
                  <ArrowsClockwise className="w-5 h-5 animate-spin text-blue-400" />
                  Đang tải các nhóm chat...
                </div>
              ) : filteredRooms.length === 0 ? (
                <div className="py-12 px-4 text-center text-xs text-slate-500">
                  Không tìm thấy nhóm chat phù hợp.
                </div>
              ) : (
                filteredRooms.map((r) => {
                  const meta = ROOM_TYPE_META[r.room_type] || ROOM_TYPE_META.public;
                  const isSelected = r.id === selectedRoomId;
                  return (
                    <button
                      key={r.id}
                      onClick={() => {
                        setSelectedRoomId(r.id);
                        setSubPanel('none');
                        setMobileShowChat(true);
                      }}
                      className={`w-full p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                        isSelected
                          ? 'bg-blue-600/15 border-blue-500/60 shadow-md'
                          : 'bg-[#131B2E]/70 border-slate-800/90 hover:border-slate-700 hover:bg-[#161F30]'
                      }`}
                    >
                      <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700/80 flex items-center justify-center text-lg shrink-0 overflow-visible">
                        {r.room_type === 'direct' && r.peer_user ? (
                          <AvatarFrame
                            src={getImageUrl(r.peer_user.avatar_url)}
                            frameUrl={getImageUrl(r.peer_user.avatar_frame_url)}
                            alt={r.peer_user.name}
                            size="sm"
                          />
                        ) : (
                          r.icon || 'CT'
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bold text-xs text-white truncate">{r.name}</span>
                          {r.is_locked && <Lock className="w-3 h-3 text-rose-400 shrink-0" title="Phòng đang khóa chat" />}
                        </div>
                        <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                          <span className={`text-[9px] px-1.5 py-0.2 rounded-full border font-bold ${meta.badge}`}>
                            {meta.label}
                          </span>
                          {r.who_can_send === 'staff_only' && (
                            <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 font-semibold">
                              Chỉ Staff nhắn
                            </span>
                          )}
                          <span className="text-[10px] text-slate-500 ml-auto">{r.members_count} TV</span>
                        </div>
                        {r.last_message && (
                          <p className="text-[11px] text-slate-400 truncate mt-1">
                            <span className="text-slate-300 font-semibold">{r.last_sender_name}: </span>
                            {r.last_message}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: ACTIVE ROOM OR SUBPANEL */}
          <div className={`${mobileShowChat ? 'flex' : 'hidden sm:flex'} flex-1 min-w-0 flex-col bg-[#0F172A] relative`}>
            {subPanel === 'create' || subPanel === 'edit' ? (
              /* CREATE / EDIT ROOM & PERMISSION SETTINGS PANEL */
              <div className="flex-1 overflow-y-auto p-5 sm:p-6">
                <div className="max-w-2xl mx-auto space-y-5">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSubPanel('none')}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                      >
                        <CaretLeft className="w-4 h-4" />
                      </button>
                      <div>
                        <h3 className="text-base font-extrabold text-white">
                          {subPanel === 'create' ? 'Tạo Nhóm Chat Mới & Phân Quyền' : `Cấu Hình & Quyền Nhóm: ${activeRoom?.name}`}
                        </h3>
                        <p className="text-[11px] text-slate-400">
                          Thiết lập chế độ hiển thị, quyền gửi tin nhắn và thành viên ban đầu
                        </p>
                      </div>
                    </div>
                  </div>

                  <form onSubmit={handleSaveRoom} className="space-y-4">
                    {/* Icon picker */}
                    <div>
                      <label className="text-xs font-bold text-slate-300 block mb-1.5">Biểu tượng nhóm</label>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {ROOM_ICONS.map((ic) => (
                          <button
                            key={ic}
                            type="button"
                            onClick={() => setRoomForm({ ...roomForm, icon: ic })}
                            className={`w-9 h-9 rounded-xl border text-lg flex items-center justify-center cursor-pointer transition ${
                              roomForm.icon === ic
                                ? 'bg-blue-600/30 border-blue-400 scale-110'
                                : 'bg-slate-900 border-slate-700 hover:border-slate-500'
                            }`}
                          >
                            {ic}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div className="sm:col-span-2">
                        <label className="text-xs font-bold text-slate-300 block mb-1">Tên nhóm chat *</label>
                        <input
                          type="text"
                          required
                          value={roomForm.name}
                          onChange={(e) => setRoomForm({ ...roomForm, name: e.target.value })}
                          placeholder="VD: CLB Review One Piece, Tổ Thủ Thư Trực Quầy..."
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-blue-500"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="text-xs font-bold text-slate-300 block mb-1">Mô tả / Nội quy nhóm</label>
                        <textarea
                          rows={2}
                          value={roomForm.description}
                          onChange={(e) => setRoomForm({ ...roomForm, description: e.target.value })}
                          placeholder="Mô tả mục đích hoạt động và nội quy trao đổi..."
                          className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-blue-500"
                        />
                      </div>

                      {/* Room visibility / type */}
                      <div>
                        <label className="text-xs font-bold text-slate-300 block mb-1.5">Phạm vi truy cập (Ai được thấy nhóm)</label>
                        <div className="space-y-2">
                          {Object.entries(ROOM_TYPE_META)
                            .filter(([key]) => key !== 'direct')
                            .map(([key, meta]) => {
                            const IconComp = meta.Icon;
                            return (
                              <label
                                key={key}
                                className={`flex items-start gap-2.5 p-2.5 rounded-xl border cursor-pointer transition ${
                                  roomForm.room_type === key
                                    ? 'bg-blue-600/15 border-blue-500'
                                    : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                                }`}
                              >
                                <input
                                  type="radio"
                                  name="room_type"
                                  checked={roomForm.room_type === key}
                                  onChange={() =>
                                    setRoomForm({
                                      ...roomForm,
                                      room_type: key,
                                      who_can_send: key === 'staff_only' ? 'staff_only' : roomForm.who_can_send,
                                    })
                                  }
                                  className="mt-0.5 accent-blue-500"
                                />
                                <div>
                                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                                    <IconComp className="w-3.5 h-3.5 text-blue-400" /> {meta.label}
                                  </div>
                                  <div className="text-[10px] text-slate-400">{meta.desc}</div>
                                </div>
                              </label>
                            );
                          })}
                        </div>
                      </div>

                      {/* Send permissions */}
                      <div>
                        <label className="text-xs font-bold text-slate-300 block mb-1.5">Phân quyền gửi tin nhắn</label>
                        <div className="space-y-2">
                          {[
                            {
                              key: 'all_members',
                              title: 'Mọi thành viên được gửi tin',
                              desc: 'Thành viên không bị tắt tiếng đều chat tự do',
                            },
                            {
                              key: 'staff_only',
                              title: 'Chỉ Thủ thư & Admin gửi tin',
                              desc: 'Độc giả chỉ đọc (phù hợp kênh Thông Báo)',
                            },
                            {
                              key: 'moderators_only',
                              title: 'Chỉ Chủ nhóm & Phó nhóm gửi tin',
                              desc: 'Kiểm soát tuyệt đối luồng tin trong nhóm',
                            },
                          ].map((opt) => (
                            <label
                              key={opt.key}
                              className={`flex items-start gap-2.5 p-2.5 rounded-xl border cursor-pointer transition ${
                                roomForm.who_can_send === opt.key
                                  ? 'bg-amber-500/15 border-amber-500/70'
                                  : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                              }`}
                            >
                              <input
                                type="radio"
                                name="who_can_send"
                                checked={roomForm.who_can_send === opt.key}
                                onChange={() => setRoomForm({ ...roomForm, who_can_send: opt.key })}
                                className="mt-0.5 accent-amber-500"
                              />
                              <div>
                                <div className="text-xs font-bold text-white">{opt.title}</div>
                                <div className="text-[10px] text-slate-400">{opt.desc}</div>
                              </div>
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>

                    {subPanel === 'edit' && (
                      <label className="flex items-center gap-2.5 p-3 rounded-xl bg-rose-950/30 border border-rose-500/30 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={roomForm.is_locked}
                          onChange={(e) => setRoomForm({ ...roomForm, is_locked: e.target.checked })}
                          className="accent-rose-500"
                        />
                        <span className="text-xs font-bold text-rose-200">
                          Tạm khóa phòng chat (ngăn thành viên thường gửi tin nhắn mới)
                        </span>
                      </label>
                    )}

                    {/* Initial member selection when creating */}
                    {subPanel === 'create' && allUsers.length > 0 && (
                      <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-200">
                            Chọn thành viên thêm sẵn vào nhóm ({roomForm.member_ids.length} đã chọn)
                          </span>
                          <span className="text-[10px] text-slate-400">Có thể phân quyền chi tiết sau khi tạo</span>
                        </div>
                        <div className="max-h-40 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5 pr-1">
                          {allUsers
                            .filter((u) => u.id !== user.id)
                            .filter((u) => roomForm.room_type !== 'staff_only' || ['admin', 'librarian'].includes(u.role))
                            .map((u) => {
                              const checked = roomForm.member_ids.includes(u.id);
                              return (
                                <label
                                  key={u.id}
                                  className={`flex items-center gap-2 p-2 rounded-xl border text-xs cursor-pointer ${
                                    checked
                                      ? 'bg-blue-600/20 border-blue-500/60'
                                      : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => {
                                      setRoomForm((prev) => ({
                                        ...prev,
                                        member_ids: checked
                                          ? prev.member_ids.filter((id) => id !== u.id)
                                          : [...prev.member_ids, u.id],
                                      }));
                                    }}
                                    className="accent-blue-500"
                                  />
                                  <div className="min-w-0 flex-1">
                                    <div className="font-bold text-slate-100 truncate">{u.name}</div>
                                    <div className="text-[10px] text-slate-400 truncate">
                                      {u.role === 'admin' ? 'Admin' : u.role === 'librarian' ? 'Thủ thư' : 'Độc giả'} · {u.email}
                                    </div>
                                  </div>
                                </label>
                              );
                            })}
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setSubPanel('none')}
                        className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 cursor-pointer"
                      >
                        Hủy
                      </button>
                      <button
                        type="submit"
                        disabled={savingForm}
                        className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-extrabold shadow-md cursor-pointer disabled:opacity-50"
                      >
                        {savingForm ? 'Đang lưu...' : subPanel === 'create' ? 'Tạo Nhóm Chat' : 'Lưu Cài Đặt Quyền'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            ) : subPanel === 'members' ? (
              /* MEMBERS & PERMISSIONS MANAGEMENT PANEL */
              <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSubPanel('none')}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                    >
                      <CaretLeft className="w-4 h-4" />
                    </button>
                    <div>
                      <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                        <Users className="w-4 h-4 text-blue-400" />
                        Thành Viên & Phân Quyền · {activeRoom?.name}
                      </h3>
                      <p className="text-[11px] text-slate-400">
                        {myPerms?.can_manage_room
                          ? 'Thủ thư & Admin có thể thêm/xóa thành viên, bổ nhiệm Phó nhóm, bật chế độ Chỉ Đọc hoặc Tắt Tiếng.'
                          : 'Danh sách thành viên đang tham gia nhóm chat này.'}
                      </p>
                    </div>
                  </div>
                  <div className="relative">
                    <MagnifyingGlass className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={memberSearch}
                      onChange={(e) => setMemberSearch(e.target.value)}
                      placeholder="Lọc thành viên..."
                      className="pl-8 pr-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                    />
                  </div>
                </div>

                {/* Add member toolbar (Only room managers) */}
                {myPerms?.can_manage_room && (
                  <form
                    onSubmit={handleAddMember}
                    className="p-4 rounded-2xl bg-[#131B2E] border border-blue-500/30 flex flex-wrap items-end gap-3"
                  >
                    <div className="flex-1 min-w-[200px]">
                      <label className="text-[11px] font-bold text-slate-300 block mb-1">Thêm thành viên vào nhóm</label>
                      <select
                        value={addMemberUserId}
                        onChange={(e) => setAddMemberUserId(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                      >
                        <option value="">-- Chọn tài khoản ({availableUsers.length} khả dụng) --</option>
                        {availableUsers.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.name} ({u.role === 'admin' ? 'Admin' : u.role === 'librarian' ? 'Thủ thư' : 'Độc giả'}) — {u.email}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="w-36">
                      <label className="text-[11px] font-bold text-slate-300 block mb-1">Vai trò trong nhóm</label>
                      <select
                        value={addMemberRole}
                        onChange={(e) => setAddMemberRole(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                      >
                        <option value="member">Thành viên</option>
                        <option value="moderator">Phó nhóm (Mod)</option>
                      </select>
                    </div>

                    <label className="flex items-center gap-1.5 text-xs text-slate-300 pb-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={addMemberCanSend}
                        onChange={(e) => setAddMemberCanSend(e.target.checked)}
                        className="accent-emerald-500"
                      />
                      <span>Cho nhắn tin</span>
                    </label>

                    <button
                      type="submit"
                      disabled={!addMemberUserId}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" /> Thêm Vào Nhóm
                    </button>
                  </form>
                )}

                {/* Members Table/List */}
                {loadingMembers ? (
                  <div className="py-10 text-center text-xs text-slate-400">Đang tải danh sách thành viên...</div>
                ) : (
                  <div className="space-y-2">
                    {filteredMembers.map((m) => {
                      const canEditThisMember =
                        myPerms?.can_manage_room &&
                        !(user.role !== 'admin' && m.role === 'admin');
                      return (
                        <div
                          key={m.user_id}
                          className={`p-3.5 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${
                            m.is_muted
                              ? 'bg-rose-950/20 border-rose-500/30'
                              : 'bg-[#131B2E] border-slate-800'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <button
                              type="button"
                              onClick={() => setProfileUserId(m.user_id)}
                              className="shrink-0 cursor-pointer hover:scale-105 transition-transform"
                              title={`Xem trang cá nhân của ${m.name}`}
                            >
                              <AvatarFrame
                                src={getImageUrl(m.avatar_url)}
                                frameUrl={getImageUrl(m.avatar_frame_url)}
                                alt={m.name}
                                size="sm"
                              />
                            </button>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <button
                                  type="button"
                                  onClick={() => setProfileUserId(m.user_id)}
                                  className="font-bold text-xs text-white hover:text-blue-300 hover:underline cursor-pointer text-left"
                                  title={`Xem trang cá nhân của ${m.name}`}
                                >
                                  {m.name}
                                </button>
                                {roleBadge(m.role, m.member_role)}
                                {m.is_muted && (
                                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-rose-600/30 text-rose-200 font-bold">
                                    Đang tắt tiếng
                                  </span>
                                )}
                                {!m.can_send && !m.is_muted && (
                                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">
                                    Chỉ đọc
                                  </span>
                                )}
                              </div>
                              {isStaff && (
                                <div className="text-[10px] text-slate-400 font-mono truncate">{m.email}</div>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 flex-wrap">
                            {Number(m.user_id) !== Number(user?.id) && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => setProfileUserId(m.user_id)}
                                  className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-bold text-slate-200 flex items-center gap-1 cursor-pointer"
                                  title={`Xem trang cá nhân của ${m.name}`}
                                >
                                  <User className="w-3 h-3 text-violet-400" />
                                  <span className="hidden sm:inline">Hồ sơ</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={startingDm}
                                  onClick={() => handleStartDirectMessage(m.user_id, m.name)}
                                  className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-fuchsia-600 to-violet-600 hover:from-fuchsia-500 hover:to-violet-500 text-[11px] font-extrabold text-white shadow-xs flex items-center gap-1 cursor-pointer transition"
                                  title={`Nhắn tin riêng với ${m.name}`}
                                >
                                  <ChatCircle className="w-3 h-3" />
                                  <span>Nhắn riêng</span>
                                </button>
                              </>
                            )}

                            {canEditThisMember && (
                              <>
                                <select
                                  value={m.member_role}
                                  onChange={(e) => handleUpdateMemberPerm(m.user_id, { member_role: e.target.value })}
                                  className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-[11px] font-bold text-slate-200 cursor-pointer"
                                  title="Phân quyền vai trò trong nhóm"
                                >
                                  <option value="member">Thành viên</option>
                                  <option value="moderator">Phó nhóm</option>
                                  {(user.role === 'admin' || myPerms?.member_role === 'owner') && (
                                    <option value="owner">Chủ nhóm</option>
                                  )}
                                </select>

                                <button
                                  onClick={() => handleUpdateMemberPerm(m.user_id, { can_send: !m.can_send })}
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border flex items-center gap-1 cursor-pointer ${
                                    m.can_send
                                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/25'
                                      : 'bg-amber-500/15 text-amber-300 border-amber-500/40 hover:bg-amber-500/25'
                                  }`}
                                  title="Bật/tắt quyền gửi tin nhắn"
                                >
                                  {m.can_send ? <ChatCircle className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                                  {m.can_send ? 'Được chat' : 'Chỉ đọc'}
                                </button>

                                <button
                                  onClick={() => handleUpdateMemberPerm(m.user_id, { is_muted: !m.is_muted })}
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border flex items-center gap-1 cursor-pointer ${
                                    m.is_muted
                                      ? 'bg-rose-600 text-white border-rose-400'
                                      : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-rose-300'
                                  }`}
                                  title={m.is_muted ? 'Bỏ tắt tiếng thành viên này' : 'Tắt tiếng (cấm chat) thành viên này'}
                                >
                                  {m.is_muted ? <SpeakerSlash className="w-3 h-3" /> : <SpeakerHigh className="w-3 h-3" />}
                                  {m.is_muted ? 'Bỏ cấm' : 'Tắt tiếng'}
                                </button>

                                {m.user_id !== user.id && (
                                  <button
                                    onClick={() => handleRemoveMember(m)}
                                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-400 hover:text-white transition cursor-pointer"
                                    title="Mời thành viên ra khỏi nhóm"
                                  >
                                    <UserMinus className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : !activeRoom ? (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8 text-center gap-3">
                <ChatCircle className="w-12 h-12 text-slate-600" />
                <p className="text-sm font-bold text-slate-300">Chọn một nhóm chat bên trái để bắt đầu trò chuyện</p>
                {canCreateRoom && (
                  <button
                    onClick={openCreatePanel}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold cursor-pointer"
                  >
                    + Tạo Nhóm Chat Đầu Tiên
                  </button>
                )}
              </div>
            ) : (
              /* ACTIVE CHAT ROOM VIEW */
              <>
                {/* Room Header */}
                <div className="px-2.5 sm:px-5 py-2.5 sm:py-3 bg-[#131B2E] border-b border-slate-800 flex items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => setMobileShowChat(false)}
                      className="sm:hidden w-9 h-9 flex items-center justify-center rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 shrink-0 cursor-pointer"
                      title="Quay lại danh sách nhóm"
                      aria-label="Quay lại danh sách nhóm"
                    >
                      <CaretLeft className="w-5 h-5" />
                    </button>
                    {activeRoom.room_type === 'direct' && activeRoom.peer_user ? (
                      <button
                        type="button"
                        onClick={() => setProfileUserId(activeRoom.peer_user.id)}
                        className="shrink-0 cursor-pointer hover:scale-105 transition-transform"
                        title={`Xem trang cá nhân của ${activeRoom.peer_user.name}`}
                      >
                        <AvatarFrame
                          src={getImageUrl(activeRoom.peer_user.avatar_url)}
                          frameUrl={getImageUrl(activeRoom.peer_user.avatar_frame_url)}
                          alt={activeRoom.peer_user.name}
                          size="sm"
                        />
                      </button>
                    ) : (
                      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center text-lg sm:text-xl shrink-0">
                        {activeRoom.icon || 'CT'}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        {activeRoom.room_type === 'direct' && activeRoom.peer_user ? (
                          <button
                            type="button"
                            onClick={() => setProfileUserId(activeRoom.peer_user.id)}
                            className="font-extrabold text-sm text-white hover:text-blue-300 hover:underline truncate cursor-pointer text-left"
                            title="Xem trang cá nhân"
                          >
                            {activeRoom.name}
                          </button>
                        ) : (
                          <h3 className="font-extrabold text-sm text-white truncate">{activeRoom.name}</h3>
                        )}
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full border font-bold ${
                            (ROOM_TYPE_META[activeRoom.room_type] || ROOM_TYPE_META.public).badge
                          }`}
                        >
                          {(ROOM_TYPE_META[activeRoom.room_type] || ROOM_TYPE_META.public).label}
                        </span>
                        {activeRoom.room_type === 'direct' && activeRoom.peer_user ? (
                          roleBadge(activeRoom.peer_user.role, null)
                        ) : (
                          <span className="hidden sm:inline-flex text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 font-semibold">
                            {WHO_SEND_LABELS[activeRoom.who_can_send] || 'Mọi thành viên'}
                          </span>
                        )}
                        {activeRoom.is_locked && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 font-bold flex items-center gap-1">
                            <Lock className="w-3 h-3" /> Đang khóa
                          </span>
                        )}
                      </div>
                      {activeRoom.description && (
                        <p className="text-[11px] text-slate-400 truncate mt-0.5">{activeRoom.description}</p>
                      )}
                    </div>
                  </div>

                  {/* Room Actions */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    {activeRoom.room_type === 'direct' && activeRoom.peer_user ? (
                      <button
                        type="button"
                        onClick={() => setProfileUserId(activeRoom.peer_user.id)}
                        className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-xs font-extrabold text-white shadow-sm flex items-center gap-1.5 cursor-pointer transition"
                        title={`Xem trang cá nhân của ${activeRoom.peer_user.name}`}
                      >
                        <User className="w-3.5 h-3.5" />
                        <span>Trang Cá Nhân</span>
                      </button>
                    ) : (
                      <button
                        onClick={openMembersPanel}
                        className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1.5 cursor-pointer"
                        aria-label={myPerms?.can_manage_room ? 'Quản lý và phân quyền thành viên' : 'Xem danh sách thành viên'}
                        title={myPerms?.can_manage_room ? 'Quản lý & phân quyền thành viên' : 'Xem danh sách thành viên'}
                      >
                        <Users className="w-3.5 h-3.5 text-blue-400" />
                        <span className="hidden md:inline">
                          {myPerms?.can_manage_room ? 'Phân Quyền TV' : 'Thành Viên'}
                        </span>
                      </button>
                    )}

                    {myPerms?.can_manage_room && (
                      <>
                        <button
                          onClick={openEditPanel}
                          className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-amber-300 flex items-center gap-1.5 cursor-pointer"
                          title="Cài đặt thông tin & phân quyền phòng"
                        >
                          <GearSix className="w-3.5 h-3.5" />
                          <span className="hidden lg:inline">Cài Đặt</span>
                        </button>
                        <button
                          onClick={handleQuickToggleLock}
                          className={`p-1.5 rounded-xl border cursor-pointer ${
                            activeRoom.is_locked
                              ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-600/30'
                              : 'bg-amber-600/20 text-amber-300 border-amber-500/40 hover:bg-amber-600/30'
                          }`}
                          aria-label={activeRoom.is_locked ? 'Mở khóa chat cho nhóm' : 'Tạm khóa chat toàn nhóm'}
                          title={activeRoom.is_locked ? 'Mở khóa chat cho nhóm' : 'Tạm khóa chat toàn nhóm'}
                        >
                          {activeRoom.is_locked ? <LockOpen className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                        </button>
                      </>
                    )}

                    {myPerms?.can_delete_room && (
                      <button
                        onClick={handleDeleteRoom}
                        className="p-1.5 rounded-xl bg-rose-950/60 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/30 cursor-pointer"
                        title="Xóa nhóm chat này"
                       aria-label="Xóa nhóm chat này">
                        <Trash className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Pinned Message Banner */}
                {pinnedMessages.length > 0 && (
                  <div className="px-5 py-2 bg-amber-950/35 border-b border-amber-500/30 flex items-center gap-2 text-xs text-amber-200 shrink-0">
                    <PushPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span className="font-bold text-amber-300 shrink-0">Ghim:</span>
                    <span className="truncate flex-1">{pinnedMessages[pinnedMessages.length - 1].content}</span>
                  </div>
                )}

                {/* Messages Feed */}
                <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-4">
                  {loadingMsgs ? (
                    <div className="py-12 text-center text-xs text-slate-400 flex flex-col items-center gap-2">
                      <ArrowsClockwise className="w-5 h-5 animate-spin text-blue-400" />
                      Đang tải nội dung cuộc trò chuyện...
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="py-12 text-center text-xs text-slate-500">
                      Chưa có tin nhắn nào trong nhóm. Hãy là người đầu tiên gửi lời chào!
                    </div>
                  ) : (
                    messages.map((msg) => {
                      const isMe = Number(msg.user_id) === Number(user?.id);
                      const s = msg.sender || {};
                      return (
                        <div key={msg.id} className={`flex items-start gap-3 group ${isMe ? 'flex-row-reverse' : ''}`}>
                          <button
                            type="button"
                            onClick={() => s.id && setProfileUserId(s.id)}
                            className="pt-1 shrink-0 cursor-pointer hover:scale-105 transition-transform"
                            title={isMe ? 'Xem trang cá nhân của bạn' : `Xem trang cá nhân & nhắn tin riêng với ${s.name}`}
                          >
                            <AvatarFrame
                              src={getImageUrl(s.avatar_url)}
                              frameUrl={getImageUrl(s.avatar_frame_url)}
                              alt={s.name}
                              size="sm"
                            />
                          </button>

                          <div className={`max-w-[78%] flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                            <div className={`flex items-center gap-1.5 flex-wrap mb-1 ${isMe ? 'justify-end' : ''}`}>
                              <button
                                type="button"
                                data-testid={!isMe ? `chat-sender-name-${s.id}` : undefined}
                                onClick={() => s.id && setProfileUserId(s.id)}
                                className="text-xs font-bold text-slate-200 hover:text-blue-300 hover:underline cursor-pointer text-left"
                                title={isMe ? 'Xem trang cá nhân của bạn' : `Bấm để xem trang cá nhân của ${s.name}`}
                              >
                                {s.name}
                              </button>
                              {roleBadge(s.role, s.member_role)}
                              {s.active_title_name && (
                                <span
                                  className={`text-[9px] px-2 py-0.2 rounded-full border font-bold inline-flex items-center gap-0.5 ${
                                    s.active_title_color || 'bg-amber-950 text-amber-300 border-amber-500/40'
                                  }`}
                                >
                                  {s.active_title_icon && <span>{s.active_title_icon}</span>}
                                  <span>{s.active_title_name}</span>
                                </span>
                              )}
                              <span className="text-[10px] text-slate-500">{formatTime(msg.created_at)}</span>
                            </div>

                            <div className="flex items-center gap-1.5">
                              {isMe && (
                                <div className="opacity-0 group-hover:opacity-100 transition flex items-center gap-1">
                                  {myPerms?.can_moderate_messages && (
                                    <button
                                      onClick={() => handleTogglePin(msg.id)}
                                      className={`p-1 rounded-lg hover:bg-slate-800 cursor-pointer ${
                                        msg.is_pinned ? 'text-amber-400' : 'text-slate-500 hover:text-amber-300'
                                      }`}
                                      title={msg.is_pinned ? 'Bỏ ghim' : 'Ghim tin nhắn'}
                                    >
                                      <PushPin className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                  <button
                                    onClick={() => handleDeleteMessage(msg.id)}
                                    className="p-1 rounded-lg hover:bg-slate-800 text-slate-500 hover:text-rose-400 cursor-pointer"
                                    title="Xóa tin nhắn"
                                  >
                                    <Trash className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              )}

                              <div
                                className={`px-3.5 py-2.5 rounded-2xl text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap break-words shadow-sm space-y-2 ${
                                  isMe
                                    ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-tr-sm'
                                    : 'bg-[#161F30] text-slate-100 border border-slate-700/80 rounded-tl-sm'
                                } ${msg.is_pinned ? 'ring-1 ring-amber-400/70' : ''}`}
                              >
                                {msg.content && <div>{msg.content}</div>}
                                {msg.attached_book && (
                                  <div
                                    data-testid="chat-attached-book-card"
                                    data-keep-dark={isMe ? 'true' : undefined}
                                    className={`p-2 rounded-xl border flex items-center gap-2.5 text-left ${
                                      isMe
                                        ? 'bg-slate-950/35 border-white/25'
                                        : 'bg-slate-900/80 border-slate-700/90'
                                    }`}
                                  >
                                    {msg.attached_book.cover_image && (
                                      <img
                                        src={getImageUrl(msg.attached_book.cover_image)}
                                        alt={msg.attached_book.title}
                                        className="w-11 h-16 object-cover rounded-lg border border-white/15 shrink-0 shadow"
                                      />
                                    )}
                                    <div className="min-w-0 flex-1 space-y-1">
                                      <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300 truncate">
                                        {msg.attached_book.category_name || 'Manga'}
                                      </div>
                                      <div className="text-xs font-extrabold text-white line-clamp-2 leading-snug">
                                        {msg.attached_book.title}
                                      </div>
                                      <div className="text-[10px] text-slate-300 truncate">
                                        {msg.attached_book.author}
                                        {msg.attached_book.sale_price > 0
                                          ? ` • ${Number(msg.attached_book.sale_price).toLocaleString('vi-VN')}đ`
                                          : ''}
                                      </div>
                                      <div className="flex items-center gap-1.5 pt-0.5 flex-wrap">
                                        {onSelectBook && (
                                          <button
                                            type="button"
                                            onClick={() =>
                                              onSelectBook({
                                                id: msg.attached_book.id,
                                                title: msg.attached_book.title,
                                                author: msg.attached_book.author,
                                                cover_image: msg.attached_book.cover_image,
                                                sale_price: msg.attached_book.sale_price,
                                                category: { name: msg.attached_book.category_name },
                                              })
                                            }
                                            className="px-2 py-0.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[10px] font-bold cursor-pointer transition"
                                          >
                                            Chi tiết
                                          </button>
                                        )}
                                        {onOpenFlipbook && (
                                          <button
                                            type="button"
                                            onClick={() =>
                                              onOpenFlipbook({
                                                id: msg.attached_book.id,
                                                title: msg.attached_book.title,
                                                author: msg.attached_book.author,
                                                cover_image: msg.attached_book.cover_image,
                                              })
                                            }
                                            className="px-2 py-0.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[10px] font-extrabold flex items-center gap-1 cursor-pointer transition"
                                          >
                                            <BookOpenText className="w-3 h-3" /> Đọc thử 20T
                                          </button>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>

                              {!isMe && (
                                <div className="opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition flex items-center gap-1">
                                  {activeRoom.room_type !== 'direct' && s.id && (
                                    <button
                                      type="button"
                                      onClick={() => handleStartDirectMessage(s.id, s.name)}
                                      className="p-1 rounded-lg hover:bg-slate-800 text-slate-500 hover:text-fuchsia-300 cursor-pointer"
                                      title={`Nhắn tin riêng với ${s.name}`}
                                    >
                                      <ChatCircle className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                  {myPerms?.can_moderate_messages && (
                                    <>
                                      <button
                                        onClick={() => handleTogglePin(msg.id)}
                                        className={`p-1 rounded-lg hover:bg-slate-800 cursor-pointer ${
                                          msg.is_pinned ? 'text-amber-400' : 'text-slate-500 hover:text-amber-300'
                                        }`}
                                        title={msg.is_pinned ? 'Bỏ ghim' : 'Ghim tin nhắn'}
                                      >
                                        <PushPin className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        onClick={() => handleDeleteMessage(msg.id)}
                                        className="p-1 rounded-lg hover:bg-slate-800 text-slate-500 hover:text-rose-400 cursor-pointer"
                                        title="Xóa tin nhắn này (Quyền kiểm duyệt)"
                                      >
                                        <Trash className="w-3.5 h-3.5" />
                                      </button>
                                    </>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Message Composer */}
                <div className="p-3 sm:p-3.5 bg-[#131B2E] border-t border-slate-800 shrink-0 relative">
                  {myPerms?.can_send ? (
                    <div className="space-y-2">
                      {/* Searchable Manga Picker Popover (B1) */}
                      {isBookPickerOpen && (
                        <div
                          data-testid="chat-book-picker-popover"
                          className="absolute bottom-full left-3 right-3 mb-2 bg-[#0F172A] border border-blue-500/40 rounded-2xl shadow-2xl p-3 z-30 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-extrabold text-blue-300 flex items-center gap-1.5">
                              <BookOpenText className="w-4 h-4" /> Chọn Truyện Để Chia Sẻ Vào Chat
                            </span>
                            <button
                              type="button"
                              onClick={() => setIsBookPickerOpen(false)}
                              className="p-1 text-slate-400 hover:text-white cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="relative">
                            <MagnifyingGlass className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                              type="text"
                              value={bookPickerQuery}
                              onChange={(e) => setBookPickerQuery(e.target.value)}
                              placeholder="Tìm tên truyện hoặc tác giả..."
                              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                            />
                          </div>
                          <div className="max-h-48 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                            {filteredPickerBooks.length === 0 ? (
                              <div className="col-span-full py-4 text-center text-[11px] text-slate-400">
                                Không tìm thấy truyện phù hợp.
                              </div>
                            ) : (
                              filteredPickerBooks.map((bk) => (
                                <button
                                  key={bk.id}
                                  type="button"
                                  data-testid={`chat-pick-book-${bk.id}`}
                                  onClick={() => {
                                    setAttachedBook(bk);
                                    setIsBookPickerOpen(false);
                                    messageInputRef.current?.focus();
                                  }}
                                  className="p-1.5 rounded-xl bg-slate-900/80 hover:bg-blue-600/20 border border-slate-800 hover:border-blue-500/50 flex items-center gap-2 text-left transition cursor-pointer"
                                >
                                  <img
                                    src={getImageUrl(bk.cover_image)}
                                    alt={bk.title}
                                    className="w-8 h-11 object-cover rounded-md shrink-0 border border-slate-700"
                                  />
                                  <div className="min-w-0 flex-1">
                                    <div className="text-[11px] font-bold text-white truncate">{bk.title}</div>
                                    <div className="text-[10px] text-slate-400 truncate">{bk.author}</div>
                                  </div>
                                </button>
                              ))
                            )}
                          </div>
                        </div>
                      )}

                      {/* Attached Book Preview Chip */}
                      {attachedBook && (
                        <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-blue-950/60 border border-blue-500/40 text-xs">
                          <div className="flex items-center gap-2 min-w-0">
                            <img
                              src={getImageUrl(attachedBook.cover_image)}
                              alt={attachedBook.title}
                              className="w-7 h-9 object-cover rounded border border-white/15 shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="text-[10px] font-bold text-blue-300">Thẻ truyện đính kèm</div>
                              <div className="text-xs font-bold text-white truncate">{attachedBook.title}</div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setAttachedBook(null)}
                            className="p-1 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer shrink-0"
                            title="Bỏ đính kèm truyện"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      )}

                      <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                        <button
                          type="button"
                          data-testid="chat-attach-book-btn"
                          onClick={() => setIsBookPickerOpen((v) => !v)}
                          className={`p-2.5 rounded-2xl border transition cursor-pointer shrink-0 ${
                            isBookPickerOpen || attachedBook
                              ? 'bg-blue-600/25 border-blue-400 text-blue-300'
                              : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-blue-300 hover:border-blue-500/60'
                          }`}
                          title="Đính kèm thẻ truyện vào tin nhắn"
                          aria-label="Đính kèm thẻ truyện"
                        >
                          <BookOpenText className="w-4 h-4" />
                        </button>
                        <input
                          ref={messageInputRef}
                          type="text"
                          value={draft}
                          onChange={(e) => setDraft(e.target.value)}
                          placeholder={
                            attachedBook
                              ? `Viết lời giới thiệu cho "${attachedBook.title}" (tùy chọn)...`
                              : activeRoom.room_type === 'direct'
                              ? `Nhắn tin riêng cho ${activeRoom.name}...`
                              : `Nhập tin nhắn vào "${activeRoom.name}"...`
                          }
                          maxLength={2000}
                          className="flex-1 min-w-0 px-3.5 sm:px-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-700 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                        />
                        <button
                          type="submit"
                          data-testid="chat-send-btn"
                          disabled={sending || (!draft.trim() && !attachedBook)}
                          className="px-3.5 sm:px-4 py-2.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-40 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-md cursor-pointer shrink-0"
                        >
                          <PaperPlaneTilt className="w-4 h-4" />
                          <span className="hidden sm:inline">Gửi</span>
                        </button>
                      </form>
                    </div>
                  ) : (
                    <div className="px-4 py-2.5 rounded-2xl bg-amber-950/40 border border-amber-500/30 text-amber-200 text-xs font-semibold flex items-center justify-center gap-2">
                      <Lock className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>{myPerms?.send_block_reason || 'Bạn chỉ có quyền đọc trong nhóm chat này.'}</span>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Public User Profile & 1-on-1 Direct Message Modal */}
      <PublicUserProfileModal
        userId={profileUserId}
        onClose={() => setProfileUserId(null)}
        onStartDirectMessage={handleStartDirectMessage}
        onUpdateUser={onUpdateUser}
        startingDm={startingDm}
      />
    </div>
  );
}
