/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  Heart,
  Camera,
  Calendar,
  MapPin,
  Clock,
  User,
  Sparkles,
  Send,
  X,
  Share2,
  CheckCircle2,
  Bell,
  Award,
  Users,
  ChevronRight,
  Upload,
  Image as ImageIcon,
  Search,
  Smile,
  Sun,
  Moon
} from 'lucide-react';

interface Comment {
  author: string;
  avatar: string | null;
  text: string;
}

interface Post {
  id: number;
  author: string;
  dept: string;
  color: string;
  avatar: string | null;
  time: string;
  text: string;
  image: string | null;
  likes: number;
  myReaction: string | null;
  reactions: Record<string, number>;
  comments: Comment[];
}

interface UserProfile {
  accountCreated: boolean;
  name: string;
  dept: string;
  color: string;
  avatar: string | null;
}

interface NotificationItem {
  id: number;
  text: string;
  time: string;
  read: boolean;
  type: 'like' | 'comment';
}

const DEPT_COLORS: Record<string, string> = {
  'Caixas': '#E30613',
  'Frescos': '#145A32',
  'Alimentar': '#D97706',
  'Suporte': '#2563EB',
  'Chefias': '#7C3AED',
  'Externos': '#0D9488'
};

const REACTION_EMOJIS = ['❤️', '😂', '😲', '🙌', '🔥', '🎄'];

const STORAGE_KEY = 'continente_marco_natal_v13';

const INITIAL_STATE = {
  user: { accountCreated: false, name: '', dept: '', color: '#E30613', avatar: null },
  darkMode: false,
  posts: [
    {
      id: 1,
      author: 'Marta Silva',
      dept: 'Chefias',
      color: '#7C3AED',
      avatar: null,
      time: 'Hoje às 10:15',
      text: 'Bom dia equipa de Marco de Canaveses! 🎄 O nosso Jantar de Natal é no Olival da Cabana no dia 10 de Dezembro pelas 20h! Partilhem aqui fotografias e mensagens.',
      image: null,
      likes: 14,
      myReaction: null,
      reactions: { '❤️': 10, '🎄': 4 },
      comments: [
        { author: 'João Pinto (Alimentar)', avatar: null, text: 'Vai ser uma grande noite! 🙌 Já estou a preparar o visual!' }
      ]
    },
    {
      id: 2,
      author: 'Carla Ferreira',
      dept: 'Frescos',
      color: '#145A32',
      avatar: null,
      time: 'Ontem às 18:40',
      text: 'Aqui na secção dos Frescos já estamos a entrar a 100% no espírito natalício! 🥩 Alguém da zona de Alpendorada precisa de boleia para o jantar?',
      image: null,
      likes: 9,
      myReaction: null,
      reactions: { '❤️': 7, '🔥': 2 },
      comments: []
    }
  ],
  notifications: [
    {
      id: 1,
      text: 'João Pinto comentou na publicação de Marta Silva.',
      time: 'Há 10 minutos',
      read: false,
      type: 'comment' as const
    },
    {
      id: 2,
      text: 'Carla Ferreira gostou da tua publicação.',
      time: 'Há 1 hora',
      read: false,
      type: 'like' as const
    }
  ] as NotificationItem[]
};

export default function App() {
  const [state, setState] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_STATE;
  });

  const [activeTab, setActiveTab] = useState<'feed' | 'gallery' | 'info'>('feed');
  const [currentFilter, setCurrentFilter] = useState<string>('Todas');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [postText, setPostText] = useState<string>('');
  const [tempImage, setTempImage] = useState<string | null>(null);
  const [commentInputs, setCommentInputs] = useState<Record<number, string>>({});
  
  // Toast notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Active reaction picker popup ID
  const [activeReactionPostId, setActiveReactionPostId] = useState<number | null>(null);

  // Profile Modal state
  const [showProfileModal, setShowProfileModal] = useState<boolean>(!state.user.accountCreated);
  const [modalName, setModalName] = useState<string>(state.user.name || '');
  const [modalDept, setModalDept] = useState<string>(state.user.dept || '');
  const [modalAvatar, setModalAvatar] = useState<string | null>(state.user.avatar || null);

  // Notifications dropdown state
  const [showNotifDropdown, setShowNotifDropdown] = useState<boolean>(false);
  const notifRef = useRef<HTMLDivElement>(null);

  // Lightbox Modal for gallery photo
  const [lightboxImage, setLightboxImage] = useState<{ url: string; author: string; dept: string; text: string } | null>(null);

  // Countdown state
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Countdown timer calculation (December 10, 20:00)
  useEffect(() => {
    const updateTimer = () => {
      const now = new Date();
      let year = now.getFullYear();
      let eventDate = new Date(year, 11, 10, 20, 0, 0); // Dec 10
      if (now > eventDate) {
        eventDate = new Date(year + 1, 11, 10, 20, 0, 0);
      }
      const diff = eventDate.getTime() - now.getTime();
      if (diff > 0) {
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const mins = Math.floor((diff / 1000 / 60) % 60);
        const secs = Math.floor((diff / 1000) % 60);
        setCountdown({ days, hours, mins, secs });
      }
    };
    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSharePost = async (post: Post) => {
    const shareText = `Publicação de ${post.author} (${post.dept}) no Jantar de Natal do Continente Modelo Marco de Canaveses:\n\n"${post.text}"\n\nLink: ${window.location.href}`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Natal Continente Modelo Marco - ${post.author}`,
          text: shareText,
          url: window.location.href,
        });
        return;
      } catch (err) {
        // Fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(shareText);
      showToast('Conteúdo copiado para a área de transferência! 📋');
    } catch (err) {
      showToast('Não foi possível partilhar.');
    }
  };

  const toggleDarkMode = () => {
    setState((prev: any) => ({ ...prev, darkMode: !prev.darkMode }));
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      setModalAvatar(evt.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalName.trim() || !modalDept) return;

    const updatedUser: UserProfile = {
      accountCreated: true,
      name: modalName.trim(),
      dept: modalDept,
      color: DEPT_COLORS[modalDept] || '#E30613',
      avatar: modalAvatar
    };

    setState((prev: any) => ({ ...prev, user: updatedUser }));
    setShowProfileModal(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      setTempImage(evt.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!state.user.accountCreated) {
      setShowProfileModal(true);
      return;
    }
    if (!postText.trim() && !tempImage) {
      alert('Escreve uma mensagem ou adiciona uma fotografia!');
      return;
    }

    const newPost: Post = {
      id: Date.now(),
      author: state.user.name,
      dept: state.user.dept,
      color: state.user.color || DEPT_COLORS[state.user.dept] || '#E30613',
      avatar: state.user.avatar,
      time: 'Agora mesmo',
      text: postText.trim(),
      image: tempImage,
      likes: 0,
      myReaction: null,
      reactions: {},
      comments: []
    };

    setState((prev: any) => ({
      ...prev,
      posts: [newPost, ...prev.posts]
    }));

    setPostText('');
    setTempImage(null);
  };

  const handleReaction = (postId: number, emoji: string) => {
    const targetPost = state.posts.find((p: Post) => p.id === postId);
    const userName = state.user.accountCreated ? state.user.name : 'Alguém';

    setState((prev: any) => {
      const updatedPosts = prev.posts.map((p: Post) => {
        if (p.id === postId) {
          const newReactions = { ...p.reactions };
          let newLikes = p.likes;
          let newMyReaction: string | null = emoji;

          if (p.myReaction === emoji) {
            newReactions[emoji] = Math.max(0, (newReactions[emoji] || 1) - 1);
            if (newReactions[emoji] === 0) delete newReactions[emoji];
            newMyReaction = null;
            newLikes = Math.max(0, p.likes - 1);
          } else {
            if (p.myReaction) {
              newReactions[p.myReaction] = Math.max(0, (newReactions[p.myReaction] || 1) - 1);
              if (newReactions[p.myReaction] === 0) delete newReactions[p.myReaction];
            } else {
              newLikes += 1;
            }
            newReactions[emoji] = (newReactions[emoji] || 0) + 1;
          }

          return {
            ...p,
            likes: newLikes,
            myReaction: newMyReaction,
            reactions: newReactions
          };
        }
        return p;
      });

      let newNotifs = prev.notifications;
      if (targetPost && targetPost.myReaction !== emoji) {
        const notifText = targetPost.author === state.user.name
          ? `Reagiram com ${emoji} à tua publicação.`
          : `${userName} reagiu com ${emoji} à publicação de ${targetPost.author}.`;

        const newNotif: NotificationItem = {
          id: Date.now(),
          text: notifText,
          time: 'Agora mesmo',
          read: false,
          type: 'like'
        };
        newNotifs = [newNotif, ...newNotifs];
      }

      return {
        ...prev,
        posts: updatedPosts,
        notifications: newNotifs
      };
    });

    setActiveReactionPostId(null);
  };

  const handleAddComment = (postId: number, e: React.FormEvent) => {
    e.preventDefault();
    if (!state.user.accountCreated) {
      setShowProfileModal(true);
      return;
    }

    const text = commentInputs[postId]?.trim();
    if (!text) return;

    const targetPost = state.posts.find((p: Post) => p.id === postId);
    const userName = state.user.name;

    setState((prev: any) => {
      const updatedPosts = prev.posts.map((p: Post) => {
        if (p.id === postId) {
          return {
            ...p,
            comments: [
              ...p.comments,
              {
                author: `${userName} (${state.user.dept})`,
                avatar: state.user.avatar,
                text
              }
            ]
          };
        }
        return p;
      });

      const notifText = targetPost?.author === state.user.name
        ? `${userName} comentou na tua publicação.`
        : `${userName} comentou na publicação de ${targetPost?.author}.`;

      const newNotif: NotificationItem = {
        id: Date.now(),
        text: notifText,
        time: 'Agora mesmo',
        read: false,
        type: 'comment'
      };

      return {
        ...prev,
        posts: updatedPosts,
        notifications: [newNotif, ...prev.notifications]
      };
    });

    setCommentInputs((prev: any) => ({ ...prev, [postId]: '' }));
  };

  const markAllNotificationsRead = () => {
    setState((prev: any) => ({
      ...prev,
      notifications: prev.notifications.map((n: NotificationItem) => ({ ...n, read: true }))
    }));
  };

  const unreadCount = state.notifications.filter((n: NotificationItem) => !n.read).length;

  const darkMode = state.darkMode;

  const filteredPosts = state.posts.filter((p: Post) => {
    const matchesDept = currentFilter === 'Todas' || p.dept === currentFilter;
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch = !query || 
      p.text.toLowerCase().includes(query) || 
      p.author.toLowerCase().includes(query) || 
      p.dept.toLowerCase().includes(query);
    return matchesDept && matchesSearch;
  });

  const galleryImages = state.posts.filter((p: Post) => p.image !== null);

  const departments = ['Todas', 'Caixas', 'Frescos', 'Alimentar', 'Suporte', 'Chefias', 'Externos'];

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gray-950 text-gray-100' : 'bg-gray-100 text-gray-900'} pb-20 md:pb-8 transition-colors duration-200`}>
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-16 md:bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white dark:bg-white dark:text-gray-900 px-5 py-3 rounded-2xl shadow-2xl z-50 text-xs font-bold animate-in fade-in slide-in-from-bottom-3 duration-200 flex items-center gap-2">
          <CheckCircle2 size={16} className="text-[#E30613]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Lightbox Modal for Gallery */}
      {lightboxImage && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="relative max-w-3xl w-full bg-white dark:bg-gray-900 rounded-2xl overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-150">
            <button
              onClick={() => setLightboxImage(null)}
              className="absolute top-3 right-3 bg-black/60 hover:bg-black text-white p-2 rounded-full z-10 transition"
            >
              <X size={20} />
            </button>
            <div className="max-h-[70vh] bg-black flex items-center justify-center">
              <img src={lightboxImage.url} alt="Foto em destaque" className="max-h-[70vh] w-auto object-contain" />
            </div>
            <div className="p-4 bg-white dark:bg-gray-900 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-gray-900 dark:text-gray-100">{lightboxImage.author}</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-red-50 dark:bg-red-950/60 text-[#E30613]">
                  {lightboxImage.dept}
                </span>
              </div>
              {lightboxImage.text && (
                <p className="text-xs text-gray-600 dark:text-gray-300 line-clamp-2">{lightboxImage.text}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Onboarding / Profile Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-2xl max-w-md w-full p-6 shadow-2xl border-t-8 border-[#E30613] animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-950 text-[#E30613] flex items-center justify-center font-bold text-xl">
                  🎄
                </div>
                <div>
                  <h2 className="text-xl font-bold">
                    {state.user.accountCreated ? 'Editar Perfil' : 'Criar a Tua Conta'}
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Jantar de Natal • Continente Modelo Marco</p>
                </div>
              </div>
              {state.user.accountCreated && (
                <button
                  onClick={() => setShowProfileModal(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <X size={20} />
                </button>
              )}
            </div>

            <p className="text-sm text-gray-600 dark:text-gray-300 mb-4 leading-relaxed">
              {state.user.accountCreated
                ? 'Atualiza os teus dados e fotografia para aparecerem no mural.'
                : 'Indica o teu nome, secção e adiciona uma fotografia de perfil para entrar na rede social.'}
            </p>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              {/* Profile Picture Uploader */}
              <div className="flex flex-col items-center justify-center mb-2">
                <div className="relative w-20 h-20 rounded-full border-2 border-dashed border-gray-300 dark:border-gray-700 overflow-hidden bg-gray-50 dark:bg-gray-800 flex items-center justify-center shadow-inner group">
                  {modalAvatar ? (
                    <img src={modalAvatar} alt="Foto de perfil" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-2xl">🎅</span>
                  )}
                  <label className="absolute inset-0 bg-black/40 text-white flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer text-[10px] font-bold">
                    <Upload size={16} />
                    <span>Alterar</span>
                    <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                  </label>
                </div>
                <label className="text-xs font-semibold text-[#E30613] mt-1.5 cursor-pointer hover:underline">
                  Adicionar Foto de Perfil
                  <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1">
                  O teu Nome
                </label>
                <input
                  type="text"
                  required
                  value={modalName}
                  onChange={e => setModalName(e.target.value)}
                  placeholder="Ex: Rui Moreira"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:border-[#E30613] focus:ring-2 focus:ring-red-100 outline-none transition text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1">
                  A tua Secção / Área
                </label>
                <select
                  required
                  value={modalDept}
                  onChange={e => setModalDept(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:border-[#E30613] focus:ring-2 focus:ring-red-100 outline-none transition text-sm"
                >
                  <option value="" disabled>Seleciona a tua secção...</option>
                  <option value="Caixas">Caixas</option>
                  <option value="Frescos">Frescos</option>
                  <option value="Alimentar">Alimentar</option>
                  <option value="Suporte">Suporte</option>
                  <option value="Chefias">Chefias</option>
                  <option value="Externos">Externos</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                {state.user.accountCreated && (
                  <button
                    type="button"
                    onClick={() => setShowProfileModal(false)}
                    className="px-4 py-2 rounded-full text-sm font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
                  >
                    Cancelar
                  </button>
                )}
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full text-sm font-semibold bg-[#E30613] text-white hover:bg-[#B8000B] shadow-md hover:shadow transition transform active:scale-95"
                >
                  {state.user.accountCreated ? 'Guardar Alterações' : 'Entrar no Mural 🎄'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Top Header Banner */}
      <header className="bg-gradient-to-r from-[#E30613] via-[#990009] to-[#145A32] text-white sticky top-0 z-40 shadow-lg">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-white text-[#E30613] rounded-full flex items-center justify-center font-black text-2xl shadow-md">
              C
            </div>
            <div>
              <h1 className="text-base md:text-lg font-black tracking-tight leading-tight">
                Natal Continente Modelo
              </h1>
              <p className="text-xs text-red-100 font-medium opacity-95">
                Marco de Canaveses • Rede Social do Jantar
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Dark Mode Toggle Button */}
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 text-white transition flex items-center justify-center"
              title={darkMode ? 'Mudar para Modo Claro' : 'Mudar para Modo Escuro'}
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Notification Bell with Dropdown */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => {
                  setShowNotifDropdown(prev => !prev);
                  if (!showNotifDropdown && unreadCount > 0) {
                    markAllNotificationsRead();
                  }
                }}
                className="relative p-2 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 text-white transition flex items-center justify-center"
                title="Notificações"
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-yellow-400 text-gray-950 font-black text-[10px] w-4 h-4 rounded-full flex items-center justify-center shadow">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Dropdown */}
              {showNotifDropdown && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="bg-gray-50 dark:bg-gray-800 px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                    <h3 className="font-bold text-xs uppercase tracking-wider text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                      <Bell size={14} className="text-[#E30613]" /> Notificações da Loja
                    </h3>
                    <button
                      onClick={markAllNotificationsRead}
                      className="text-[11px] font-semibold text-[#E30613] hover:underline"
                    >
                      Marcar lidas
                    </button>
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-800">
                    {state.notifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-gray-400">
                        Ainda não tens notificações.
                      </div>
                    ) : (
                      state.notifications.map((n: NotificationItem) => (
                        <div
                          key={n.id}
                          className={`p-3.5 text-xs flex items-start gap-3 transition ${
                            !n.read ? 'bg-red-50/60 dark:bg-red-950/40 font-medium' : 'hover:bg-gray-50 dark:hover:bg-gray-800/50'
                          }`}
                        >
                          <span className="text-base mt-0.5">
                            {n.type === 'like' ? '❤️' : '💬'}
                          </span>
                          <div className="flex-1">
                            <p className="text-gray-800 dark:text-gray-200 leading-relaxed">{n.text}</p>
                            <span className="text-[10px] text-gray-400 mt-1 block">{n.time}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Pill */}
            <button
              onClick={() => setShowProfileModal(true)}
              className="flex items-center gap-2 bg-white/15 hover:bg-white/25 border border-white/30 px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-sm transition shadow-sm"
            >
              {state.user.accountCreated && state.user.avatar ? (
                <img src={state.user.avatar} alt="Avatar" className="w-6 h-6 rounded-full object-cover" />
              ) : (
                <span>🎅</span>
              )}
              <span className="max-w-[120px] md:max-w-[160px] truncate">
                {state.user.accountCreated ? `${state.user.name} (${state.user.dept})` : 'Criar Conta'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <main className="max-w-6xl mx-auto px-4 mt-6 grid grid-cols-1 md:grid-cols-[260px_1fr_300px] gap-6 items-start">
        
        {/* Left Sidebar */}
        <aside className="hidden md:block space-y-4 sticky top-20">
          <div className={`${darkMode ? 'bg-gray-900 border-gray-800 text-gray-200' : 'bg-white border-gray-200 text-gray-900'} rounded-2xl border p-3 shadow-sm`}>
            <nav className="space-y-1.5">
              <button
                onClick={() => setActiveTab('feed')}
                className={`w-full text-left px-4 py-3 rounded-xl font-semibold text-sm flex items-center gap-3 transition ${
                  activeTab === 'feed'
                    ? 'bg-[#E30613] text-white shadow-md'
                    : darkMode ? 'text-gray-300 hover:bg-gray-800 hover:text-[#E30613]' : 'text-gray-700 hover:bg-red-50 hover:text-[#E30613]'
                }`}
              >
                <span>🎄</span> Mural da Equipa
              </button>
              <button
                onClick={() => setActiveTab('gallery')}
                className={`w-full text-left px-4 py-3 rounded-xl font-semibold text-sm flex items-center gap-3 transition ${
                  activeTab === 'gallery'
                    ? 'bg-[#E30613] text-white shadow-md'
                    : darkMode ? 'text-gray-300 hover:bg-gray-800 hover:text-[#E30613]' : 'text-gray-700 hover:bg-red-50 hover:text-[#E30613]'
                }`}
              >
                <span>📸</span> Galeria de Fotos
              </button>
              <button
                onClick={() => setActiveTab('info')}
                className={`w-full text-left px-4 py-3 rounded-xl font-semibold text-sm flex items-center gap-3 transition ${
                  activeTab === 'info'
                    ? 'bg-[#E30613] text-white shadow-md'
                    : darkMode ? 'text-gray-300 hover:bg-gray-800 hover:text-[#E30613]' : 'text-gray-700 hover:bg-red-50 hover:text-[#E30613]'
                }`}
              >
                <span>📍</span> Detalhes & Programa
              </button>
            </nav>
          </div>

          <div className={`${darkMode ? 'bg-gray-900 border-gray-800 text-gray-200' : 'bg-white border-gray-200 text-gray-900'} rounded-2xl border p-4 shadow-sm`}>
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2.5 flex items-center gap-1.5">
              <Users size={14} className="text-[#E30613]" /> Atividade da Loja
            </h3>
            <div className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
              <div className={`flex justify-between items-center ${darkMode ? 'bg-gray-800/60' : 'bg-gray-50'} p-2 rounded-xl`}>
                <span>Publicações no mural</span>
                <span className="font-bold text-[#E30613] text-base">{state.posts.length}</span>
              </div>
              <div className={`flex justify-between items-center ${darkMode ? 'bg-gray-800/60' : 'bg-gray-50'} p-2 rounded-xl`}>
                <span>Fotos na galeria</span>
                <span className="font-bold text-[#145A32] dark:text-green-400 text-base">{galleryImages.length}</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Center Content Column */}
        <section className="space-y-5">
          {activeTab === 'feed' && (
            <>
              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Pesquisar publicações por texto, colega ou secção..."
                  className={`w-full ${darkMode ? 'bg-gray-900 border-gray-800 text-gray-100 placeholder-gray-500' : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400'} rounded-2xl pl-11 pr-4 py-3 text-sm shadow-sm focus:border-[#E30613] focus:ring-2 focus:ring-red-100 outline-none transition`}
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              {/* Post Composer */}
              <div className={`${darkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} rounded-2xl border p-4 shadow-sm`}>
                <textarea
                  value={postText}
                  onChange={e => setPostText(e.target.value)}
                  placeholder={
                    state.user.accountCreated
                      ? `O que queres partilhar com a equipa, ${state.user.name}? 🎄`
                      : 'Cria a tua conta para partilhar mensagens, fotos ou boleias...'
                  }
                  className={`w-full ${darkMode ? 'bg-gray-800/60 border-gray-700 text-gray-100 placeholder-gray-400' : 'bg-white border-gray-200 text-gray-900'} border rounded-xl p-3.5 text-sm resize-none h-24 focus:border-[#E30613] focus:ring-2 focus:ring-red-100 outline-none transition`}
                />

                {tempImage && (
                  <div className="relative mb-3 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 max-h-64">
                    <img src={tempImage} alt="Pré-visualização" className="w-full h-full object-cover max-h-64" />
                    <button
                      onClick={() => setTempImage(null)}
                      className="absolute top-2 right-2 bg-black/70 hover:bg-black text-white p-1.5 rounded-full shadow transition"
                    >
                      <X size={16} />
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-between flex-wrap gap-3 pt-2 border-t border-gray-100 dark:border-gray-800">
                  <label className={`cursor-pointer inline-flex items-center gap-2 ${darkMode ? 'bg-gray-800 hover:bg-gray-700 text-gray-200' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'} px-3.5 py-2 rounded-full text-xs font-semibold transition`}>
                    <Camera size={16} className="text-[#E30613]" /> Adicionar Foto
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>

                  <button
                    onClick={handleCreatePost}
                    className="inline-flex items-center gap-2 bg-[#E30613] hover:bg-[#B8000B] text-white px-5 py-2 rounded-full text-xs font-bold shadow-md hover:shadow transition active:scale-95"
                  >
                    <span>Publicar 🎄</span>
                  </button>
                </div>
              </div>

              {/* Department Filter Chips */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                {departments.map(dept => (
                  <button
                    key={dept}
                    onClick={() => setCurrentFilter(dept)}
                    className={`whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-semibold transition shadow-sm ${
                      currentFilter === dept
                        ? 'bg-[#E30613] text-white'
                        : darkMode ? 'bg-gray-900 hover:bg-gray-800 text-gray-300 border border-gray-800' : 'bg-white hover:bg-gray-50 text-gray-700 border border-gray-200'
                    }`}
                  >
                    {dept === 'Todas' ? 'Todas as Secções' : dept}
                  </button>
                ))}
              </div>

              {/* Feed List */}
              <div className="space-y-4">
                {filteredPosts.length === 0 ? (
                  <div className={`${darkMode ? 'bg-gray-900 border-gray-800 text-gray-400' : 'bg-white border-gray-200 text-gray-500'} rounded-2xl border p-8 text-center text-sm`}>
                    Nenhuma publicação encontrada {searchQuery ? `para "${searchQuery}"` : 'nesta secção'}. 🎄
                  </div>
                ) : (
                  filteredPosts.map((post: Post) => {
                    const initials = post.author.split(' ').map((n: string) => n[0]).slice(0, 2).join('').toUpperCase();
                    return (
                      <article key={post.id} className={`${darkMode ? 'bg-gray-900 border-gray-800 text-gray-100' : 'bg-white border-gray-200 text-gray-900'} rounded-2xl border p-5 shadow-sm space-y-3.5 relative`}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            {post.avatar ? (
                              <img src={post.avatar} alt={post.author} className="w-10 h-10 rounded-full object-cover shadow-inner" />
                            ) : (
                              <div
                                className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white text-sm shadow-inner"
                                style={{ backgroundColor: post.color }}
                              >
                                {initials}
                              </div>
                            )}
                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className="font-bold text-sm">{post.author}</h4>
                                <span
                                  className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                                  style={{
                                    backgroundColor: `${post.color}25`,
                                    color: post.color
                                  }}
                                >
                                  {post.dept}
                                </span>
                              </div>
                              <span className="text-xs text-gray-400">{post.time}</span>
                            </div>
                          </div>
                        </div>

                        {post.text && (
                          <p className="text-sm leading-relaxed whitespace-pre-line">
                            {post.text}
                          </p>
                        )}

                        {post.image && (
                          <div className="rounded-xl overflow-hidden border border-gray-100 dark:border-gray-800 max-h-96 bg-gray-50 dark:bg-gray-800 cursor-pointer" onClick={() => setLightboxImage({ url: post.image!, author: post.author, dept: post.dept, text: post.text })}>
                            <img src={post.image} alt="Publicação" className="w-full h-full object-cover max-h-96 hover:scale-102 transition duration-200" />
                          </div>
                        )}

                        {/* Reactions summary bar */}
                        {post.reactions && Object.keys(post.reactions).length > 0 && (
                          <div className="flex items-center gap-1.5 pt-1">
                            <div className={`flex items-center gap-1 ${darkMode ? 'bg-gray-800 text-gray-200' : 'bg-gray-100 text-gray-700'} px-2.5 py-1 rounded-full text-xs`}>
                              {Object.entries(post.reactions).map(([emoji, count]) => (
                                <span key={emoji} className="inline-flex items-center gap-0.5 mr-1 font-semibold">
                                  {emoji} <span className="text-[11px] opacity-80">{count}</span>
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Actions (Like & Reactions & Share & Comment count) */}
                        <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-800 relative">
                          <div className="flex items-center gap-2">
                            <div className="relative">
                              {/* Reaction Picker Popup */}
                              {activeReactionPostId === post.id && (
                                <div className={`absolute bottom-full left-0 mb-2 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border shadow-xl rounded-full px-3 py-1.5 flex items-center gap-2 z-30 animate-in fade-in slide-in-from-bottom-2 duration-150`}>
                                  {REACTION_EMOJIS.map(emoji => (
                                    <button
                                      key={emoji}
                                      onClick={() => handleReaction(post.id, emoji)}
                                      className="hover:scale-135 transition text-xl p-1"
                                      title={emoji}
                                    >
                                      {emoji}
                                    </button>
                                  ))}
                                </div>
                              )}

                              <div
                                className="flex items-center"
                                onMouseLeave={() => setActiveReactionPostId(null)}
                              >
                                <button
                                  onClick={() => handleReaction(post.id, post.myReaction || '❤️')}
                                  onMouseEnter={() => setActiveReactionPostId(post.id)}
                                  className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition ${
                                    post.myReaction
                                      ? 'text-[#E30613] bg-red-50 dark:bg-red-950/50'
                                      : darkMode ? 'text-gray-300 hover:bg-gray-800' : 'text-gray-600 hover:bg-gray-100'
                                  }`}
                                >
                                  <span>{post.myReaction || '❤️'}</span>
                                  <span>{post.myReaction ? 'Reagido' : 'Gosto'} ({post.likes})</span>
                                </button>

                                <button
                                  onClick={() => setActiveReactionPostId(activeReactionPostId === post.id ? null : post.id)}
                                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1 rounded-full text-xs ml-0.5"
                                  title="Mais reações"
                                >
                                  <Smile size={16} />
                                </button>
                              </div>
                            </div>

                            {/* Share button */}
                            <button
                              onClick={() => handleSharePost(post)}
                              className={`inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg transition ${
                                darkMode ? 'text-gray-300 hover:bg-gray-800' : 'text-gray-600 hover:bg-gray-100'
                              }`}
                              title="Partilhar publicação"
                            >
                              <Share2 size={15} />
                              <span className="hidden sm:inline">Partilhar</span>
                            </button>
                          </div>

                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 px-3 py-1.5">
                            <MessageSquare size={16} />
                            <span>{post.comments.length} Comentários</span>
                          </span>
                        </div>

                        {/* Comments section */}
                        <div className={`${darkMode ? 'bg-gray-800/50' : 'bg-gray-50/70'} rounded-xl p-3 space-y-2.5`}>
                          {post.comments.map((c: Comment, idx: number) => (
                            <div key={idx} className={`${darkMode ? 'bg-gray-800 border-gray-700 text-gray-200' : 'bg-white border-gray-200/60 text-gray-800'} p-2.5 rounded-lg border text-xs shadow-2xs flex items-start gap-2.5`}>
                              {c.avatar ? (
                                <img src={c.avatar} alt="Avatar" className="w-6 h-6 rounded-full object-cover mt-0.5" />
                              ) : (
                                <div className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 flex items-center justify-center font-bold text-[10px] mt-0.5">
                                  {c.author[0]}
                                </div>
                              )}
                              <div className="flex-1">
                                <strong className="font-semibold">{c.author}:</strong>{' '}
                                <span className="opacity-90">{c.text}</span>
                              </div>
                            </div>
                          ))}

                          <form
                            onSubmit={(e) => handleAddComment(post.id, e)}
                            className="flex gap-2 pt-1"
                          >
                            <input
                              type="text"
                              value={commentInputs[post.id] || ''}
                              onChange={e => setCommentInputs({ ...commentInputs, [post.id]: e.target.value })}
                              placeholder="Escreve um comentário..."
                              className={`flex-1 ${darkMode ? 'bg-gray-900 border-gray-700 text-gray-100 placeholder-gray-500' : 'bg-white border-gray-200 text-gray-900'} border rounded-full px-3.5 py-1.5 text-xs focus:border-[#E30613] outline-none transition`}
                            />
                            <button
                              type="submit"
                              className={`${darkMode ? 'bg-gray-700 hover:bg-gray-600 text-gray-200' : 'bg-gray-200 hover:bg-gray-300 text-gray-800'} px-3.5 py-1.5 rounded-full text-xs font-semibold transition`}
                            >
                              Enviar
                            </button>
                          </form>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </>
          )}

          {activeTab === 'gallery' && (
            <div className={`${darkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} rounded-2xl border p-6 shadow-sm space-y-6`}>
              <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-4">
                <div>
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    <ImageIcon className="text-[#E30613]" size={22} /> Galeria de Fotografias
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Todas as fotos partilhadas pela equipa no mural do evento.</p>
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-red-50 dark:bg-red-950/60 text-[#E30613]">
                  {galleryImages.length} {galleryImages.length === 1 ? 'Foto' : 'Fotos'}
                </span>
              </div>

              {galleryImages.length === 0 ? (
                <div className="text-center py-12 text-gray-400 space-y-3">
                  <Camera size={48} className="mx-auto text-gray-300 dark:text-gray-700 stroke-1" />
                  <p className="text-sm">Ainda não há fotografias na galeria.</p>
                  <button
                    onClick={() => setActiveTab('feed')}
                    className="px-4 py-2 bg-[#E30613] text-white rounded-full text-xs font-semibold shadow hover:bg-[#B8000B] transition"
                  >
                    Partilhar Foto no Mural 📸
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {galleryImages.map((post: Post) => (
                    <div
                      key={post.id}
                      onClick={() => setLightboxImage({ url: post.image!, author: post.author, dept: post.dept, text: post.text })}
                      className="group relative bg-gray-50 dark:bg-gray-800 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700 shadow-xs cursor-pointer hover:shadow-md transition aspect-square flex flex-col"
                    >
                      <img src={post.image!} alt="Foto do evento" className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition duration-200 flex flex-col justify-end p-3 text-white">
                        <span className="font-bold text-xs">{post.author}</span>
                        <span className="text-[10px] text-gray-200">{post.dept}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'info' && (
            <div className={`${darkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} rounded-2xl border p-6 shadow-sm space-y-6`}>
              <div>
                <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
                  <MapPin className="text-[#E30613]" size={20} /> Informações do Evento
                </h2>
                <div className={`grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm ${darkMode ? 'bg-gray-800/60 border-gray-800' : 'bg-gray-50 border-gray-100'} p-4 rounded-xl border`}>
                  <div className="space-y-1">
                    <span className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-semibold block">Data</span>
                    <strong className="opacity-90">10 de Dezembro</strong>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-semibold block">Hora</span>
                    <strong className="opacity-90">20:00h</strong>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-semibold block">Local</span>
                    <strong className="opacity-90">Olival da Cabana</strong>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-semibold block">Dress Code</span>
                    <strong className="opacity-90">Festa / Um toque de Vermelho Continente ❤️</strong>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-md font-bold mb-4 flex items-center gap-2">
                  <Clock className="text-[#145A32]" size={20} /> Programa da Noite
                </h3>
                <div className="space-y-4 border-l-2 border-red-200 dark:border-red-900 pl-4 ml-2">
                  <div className="relative">
                    <span className="absolute -left-[23px] top-0 w-3.5 h-3.5 rounded-full bg-[#E30613] ring-4 ring-white dark:ring-gray-900" />
                    <span className="text-xs font-bold text-[#E30613] bg-red-50 dark:bg-red-950/60 px-2.5 py-1 rounded-md inline-block mb-1">
                      20:00
                    </span>
                    <h4 className="font-bold text-sm">Receção</h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Receção dos convidados, fotografias no painel de Natal e welcome drink.</p>
                  </div>

                  <div className="relative">
                    <span className="absolute -left-[23px] top-0 w-3.5 h-3.5 rounded-full bg-[#145A32] ring-4 ring-white dark:ring-gray-900" />
                    <span className="text-xs font-bold text-[#145A32] bg-green-50 dark:bg-green-950/60 px-2.5 py-1 rounded-md inline-block mb-1">
                      20:30
                    </span>
                    <h4 className="font-bold text-sm">Jantar</h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Início do Jantar de Natal com serviço de mesa e vinhos da região.</p>
                  </div>

                  <div className="relative">
                    <span className="absolute -left-[23px] top-0 w-3.5 h-3.5 rounded-full bg-[#7C3AED] ring-4 ring-white dark:ring-gray-900" />
                    <span className="text-xs font-bold text-[#7C3AED] bg-purple-50 dark:bg-purple-950/60 px-2.5 py-1 rounded-md inline-block mb-1">
                      22:30
                    </span>
                    <h4 className="font-bold text-sm">Discurso das Chefias & Brinde de Natal</h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Brinde a toda a equipa de Marco de Canaveses.</p>
                  </div>

                  <div className="relative">
                    <span className="absolute -left-[23px] top-0 w-3.5 h-3.5 rounded-full bg-[#D97706] ring-4 ring-white dark:ring-gray-900" />
                    <span className="text-xs font-bold text-[#D97706] bg-amber-50 dark:bg-amber-950/60 px-2.5 py-1 rounded-md inline-block mb-1">
                      23:15
                    </span>
                    <h4 className="font-bold text-sm">Música & Pista de Dança</h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400">DJ e animação até de madrugada!</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Right Sidebar (Countdown & Quote) */}
        <aside className="space-y-4">
          <div className="bg-gradient-to-br from-[#145A32] to-[#0E3F22] text-white rounded-2xl p-5 shadow-md text-center">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-200 mb-3 flex items-center justify-center gap-1.5">
              <Sparkles size={14} /> Contagem para 10 de Dezembro
            </h3>
            <div className="grid grid-cols-4 gap-2">
              <div className="bg-white/10 rounded-xl p-2.5 backdrop-blur-xs">
                <span className="text-lg font-black block">{String(countdown.days).padStart(2, '0')}</span>
                <span className="text-[10px] uppercase tracking-wider opacity-80">Dias</span>
              </div>
              <div className="bg-white/10 rounded-xl p-2.5 backdrop-blur-xs">
                <span className="text-lg font-black block">{String(countdown.hours).padStart(2, '0')}</span>
                <span className="text-[10px] uppercase tracking-wider opacity-80">Horas</span>
              </div>
              <div className="bg-white/10 rounded-xl p-2.5 backdrop-blur-xs">
                <span className="text-lg font-black block">{String(countdown.mins).padStart(2, '0')}</span>
                <span className="text-[10px] uppercase tracking-wider opacity-80">Min</span>
              </div>
              <div className="bg-white/10 rounded-xl p-2.5 backdrop-blur-xs">
                <span className="text-lg font-black block">{String(countdown.secs).padStart(2, '0')}</span>
                <span className="text-[10px] uppercase tracking-wider opacity-80">Seg</span>
              </div>
            </div>
          </div>

          <div className={`${darkMode ? 'bg-gray-900 border-gray-800 text-gray-200' : 'bg-white border-gray-200 text-gray-900'} rounded-2xl border p-5 shadow-sm space-y-2`}>
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
              <Award size={14} className="text-[#E30613]" /> Frase do Dia
            </h3>
            <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed italic">
              "O sucesso da nossa loja em Marco de Canaveses faz-se com cada sorriso nos corredores, cada atendimento na caixa e o espírito de equipa que nos une!" ❤️🎄
            </p>
          </div>
        </aside>

      </main>

      {/* Mobile Bottom Navigation */}
      <nav className={`md:hidden fixed bottom-0 left-0 right-0 ${darkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border-t z-40 flex justify-around py-2 shadow-lg`}>
        <button
          onClick={() => setActiveTab('feed')}
          className={`flex flex-col items-center gap-1 text-[11px] font-semibold transition ${
            activeTab === 'feed' ? 'text-[#E30613]' : 'text-gray-500 dark:text-gray-400'
          }`}
        >
          <span className="text-lg">🎄</span>
          <span>Mural</span>
        </button>
        <button
          onClick={() => setActiveTab('gallery')}
          className={`flex flex-col items-center gap-1 text-[11px] font-semibold transition ${
            activeTab === 'gallery' ? 'text-[#E30613]' : 'text-gray-500 dark:text-gray-400'
          }`}
        >
          <span className="text-lg">📸</span>
          <span>Galeria</span>
        </button>
        <button
          onClick={() => setActiveTab('info')}
          className={`flex flex-col items-center gap-1 text-[11px] font-semibold transition ${
            activeTab === 'info' ? 'text-[#E30613]' : 'text-gray-500 dark:text-gray-400'
          }`}
        >
          <span className="text-lg">📍</span>
          <span>Evento</span>
        </button>
      </nav>
    </div>
  );
}
