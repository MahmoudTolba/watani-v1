<script setup lang="ts">
definePageMeta({
  middleware: 'auth'
});

import { watch } from 'vue';
const { socket, joinRoom, leaveRoom, sendMessage, onNewMessage } = useChatSocket();

type RoomMember = { id: number; type: string; name: string; image: string };
type Room = {
  id: number;
  members: RoomMember[];
  last_message_body: string | null;
  last_message_created_dt: string | null;
  is_seen: boolean;
};

type Pagination = {
  total_items: number;
  count_items: number;
  per_page: number;
  total_pages: number;
  current_page: number;
  next_page_url: string;
  perv_page_url: string;
};

type Message = {
  id: number;
  sender_id: number;
  is_sender: 0 | 1;
  body: string;
  type: "text" | string;
  duration: number;
  name: string;
  created_at: string; // "منذ ..."
  avatar: string;
};

const config = useRuntimeConfig();

// ============ Refs (اربطهم بالـ template بتاعك) ============
// input
const newMessageText = ref("");
const sending = ref(false);
const activeReceiverId = ref<number | null>(null);

// mapping: roomId -> memberable_id (عشان refresh)
const roomMemberMap = ref<Record<number, number>>({});
const rooms = ref<Room[]>([]);
const activeRoomId = ref<number | null>(null);
const activeContact = ref({
  id: null,
  type: "User",
  name: null,
  image: null,
})
const { t } = useI18n();
const authStore = useAuthStore();
const route = useRoute();

// مهم: ده ref بتاع عنصر الـ scroll container بتاع الرسائل
const messagesListRef = ref<HTMLElement | null>(null);

const roomsLoading = ref(false);
const error = ref<string | null>(null); const roomLoading = ref(false);
const loadMoreLoading = ref(false);

const messagesByRoom = ref<Record<number, { items: Message[]; pagination: Pagination | null }>>({});
const activeRoomMessages = ref<Record<number, { items: Message[] | [] }>>([]);

// ============ Helpers ============
const apiBase = computed(() => "https://backend.wattani-sa.com/api/v1");



// ============ API Helpers functions ============

// Get user token
const getAuthToken = () => {
  if (process.client) {
    try {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        return parsedUser?.token || parsedUser?.access_token;
      }
    } catch (e) {
      console.error("Error getting token from localStorage:", e);
    }
  }
  return null;
};

// Get API headers
const getHeaders = (includeContentType = true) => {
  const token = getAuthToken();
  // console.log("Token ", token)
  const headers = {
    "X-API-KEY": "5f43766dcd92b8c3e7639d2a8791063c",
    lang: "ar",
  };
  if (includeContentType) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
};


// ============ API Helpers functions ============

function dedupeMessages(list: Message[]) {
  const map = new Map<number, Message>();
  for (const m of list) map.set(m.id, m);
  return Array.from(map.values());
}

function isNearBottom(el: HTMLElement, threshold = 120) {
  return el.scrollHeight - el.scrollTop - el.clientHeight < threshold;
}


async function scrollToBottom(force = false) {
  await nextTick();
  const el = messagesListRef.value;
  if (!el) return;
  if (force || isNearBottom(el)) el.scrollTop = el.scrollHeight;
}

// ============ API Calls ============
// ⚠️ ملاحظة: انت كاتب إن get-rooms body --> message:Hi
// فهحطها زي ما هي. لو مش مطلوبة هنشيلها بعد ما نشوف الكود.
async function fetchRooms() {
  roomsLoading.value = true;
  try {
    const res: any = await $fetch(`${apiBase.value}/get-rooms`, {
      method: "GET",
      headers: getHeaders(),
      body: null,
      // headers: { Authorization: `Bearer ${token}` } // لو عندك توكن
    });

    // console.log(res?.data?.rooms)


    const list: Room[] = res?.data?.rooms || [];
    // dedupe rooms
    const map = new Map<number, Room>();
    for (const r of list) map.set(r.id, r);
    rooms.value = Array.from(map.values());
  } finally {
    roomsLoading.value = false;
  }
}

/**
 * Open/Create private room with a member:
 * create-private-room?memberable_id=41&memberable_type=User
 * بيرجع room + members + messages(pagination,data)
 */
let openRoomAbort: AbortController | null = null;

async function openPrivateRoom(memberable_id: number, memberable_type = "User") {
  activeReceiverId.value = memberable_id;

  if (openRoomAbort) openRoomAbort.abort();
  openRoomAbort = new AbortController();

  roomLoading.value = true;
  try {
    const url = `${apiBase.value}/create-private-room?memberable_id=${memberable_id}&memberable_type=${memberable_type}`;

    const res: any = await $fetch(url, { method: "POST", headers: getHeaders(), signal: openRoomAbort.signal });

    const roomId: number = res?.data?.room?.id;
    if (!roomId) return;

    // ✅ Update active contact with member info from response
    const members = res?.data?.members || [];
    if (members.length > 0 && members[0]) {
      activeContact.value = members[0];
    }

    roomMemberMap.value[roomId] = memberable_id;
    const messagesBlock = res?.data?.messages;
    const pagination: Pagination | null = messagesBlock?.pagination || null;
    const data: Message[] = messagesBlock?.data || [];

    // ✅ اقلب الرسائل (الأحدث الأول من السيرفر)
    const ordered = data.slice().reverse();

    // ✅ اعمل block الأول (عشان السوكيت لو اشتغل بسرعة ما يكسرش)
    messagesByRoom.value[roomId] = {
      items: dedupeMessages(ordered),
      pagination,
    };

    activeRoomMessages.value = dedupeMessages(ordered) || [];

    // ✅ بعد ما جهزنا البيانات… ساعتها بس نغير الـ activeRoomId
    activeRoomId.value = roomId;

    // ✅ Refresh rooms list to include the new room
    await fetchRooms();

    await scrollToBottom(true);
  } catch (e: any) {
    if (e?.name !== "AbortError") throw e;
  } finally {
    roomLoading.value = false;
  }
}


function openRoomFromRoomsList(room: Room) {
  // console.log("Getting this room's messages ", room.id)

  activeRoomId.value = room.id;

  // console.log("roommmm", room?.members[0])

  // update active contact user data
  activeContact.value = room?.members[0];

  // Join the room via socket when opening it
  if (room.id && socket?.connected) {
    joinRoom(room.id);
  }


  const member = room.members?.[0];
  if (!member?.id) return;

  // console.log("member id ", member?.id)
  // API محتاج memberable_id مش roomId ✅
  openPrivateRoom(member.id, "User");
}


/**
 * Load older messages using next_page_url (لو موجود)
 * Important: يحافظ على scroll position
 */
async function loadOlderMessages() {
  const roomId = activeRoomId.value;
  if (!roomId) return;

  const block = messagesByRoom.value[roomId];
  const nextUrl = block?.pagination?.next_page_url;
  if (!nextUrl) return;

  const el = messagesListRef.value;
  const prevScrollHeight = el?.scrollHeight || 0;
  const prevScrollTop = el?.scrollTop || 0;

  loadMoreLoading.value = true;
  try {
    const res: any = await $fetch(nextUrl, {
      method: "GET",
      // headers: { Authorization: `Bearer ${token}` }
    });

    const pagination: Pagination | null = res?.data?.messages?.pagination || res?.data?.pagination || null;
    const data: Message[] = res?.data?.messages?.data || res?.data?.data || [];

    // data غالبًا الأحدث الأول -> نقلب
    const olderOrdered = data.slice().reverse();

    const merged = dedupeMessages([...(olderOrdered || []), ...(block?.items || [])]);
    messagesByRoom.value[roomId] = {
      items: merged,
      pagination: pagination || block?.pagination || null,
    };

    await nextTick();
    if (el) {
      const newScrollHeight = el.scrollHeight;
      el.scrollTop = prevScrollTop + (newScrollHeight - prevScrollHeight);
    }
  } finally {
    loadMoreLoading.value = false;
  }
}

// ============ Computed ============
const activeMessages = computed<Message[]>(() => {
  const roomId = activeRoomId.value;
  if (!roomId) return [];
  return messagesByRoom.value[roomId]?.items || [];
});

// ============ Init ============
onMounted(async () => {
  await fetchRooms();

  // Check if user_id is in query parameters (coming from product page)
  const userIdFromQuery = route.query.user_id;
  
  if (userIdFromQuery) {
    // Open private room with the specified user
    const userId = Number(userIdFromQuery);
    await openPrivateRoom(userId, "User");
    
    // Update active contact with user info from query or from room
    // This ensures the header shows the correct user info
    const existingRoom = rooms.value.find(r => r.members?.[0]?.id === userId);
    if (existingRoom && existingRoom.members?.[0]) {
      activeContact.value = existingRoom.members[0];
    } else {
      // If room doesn't exist yet in the list, wait for the API response
      // The openPrivateRoom function will handle setting up the room
      await nextTick();
      // Try to get the member info from the newly created room
      const newRoom = rooms.value.find(r => r.members?.[0]?.id === userId);
      if (newRoom && newRoom.members?.[0]) {
        activeContact.value = newRoom.members[0];
      }
    }
  } else if (!activeRoomId.value && rooms.value?.length) {
    // open first room if no user_id in query
    const firstMember = rooms.value[0]?.members?.[0];
    activeContact.value = firstMember;
    if (firstMember?.id) openPrivateRoom(firstMember.id, "User");
  }
});


// ================================================ Socket Logic ============================================================
async function refreshActiveRoomMessages(silent = true) {
  const roomId = activeRoomId.value;
  if (!roomId) return;

  const memberId = roomMemberMap.value[roomId];
  if (!memberId) return;

  const url = `${apiBase.value}/create-private-room?memberable_id=${memberId}&memberable_type=User`;

  const el = messagesListRef.value;
  const stickToBottom = el ? isNearBottom(el, 160) : true;

  try {
    const res: any = await $fetch(url, { method: "POST" });

    const messagesBlock = res?.data?.messages;
    const pagination: Pagination | null = messagesBlock?.pagination || null;
    const data: Message[] = messagesBlock?.data || [];

    // السيرفر غالبًا بيرجع الأحدث الأول
    const ordered = data.slice().reverse();

    if (!messagesByRoom.value[roomId]) {
      messagesByRoom.value[roomId] = { items: [], pagination: null };
    }

    // merge + dedupe
    const merged = dedupeMessages([
      ...(messagesByRoom.value[roomId].items || []),
      ...ordered,
    ]);

    messagesByRoom.value[roomId].items = merged;
    messagesByRoom.value[roomId].pagination = pagination || messagesByRoom.value[roomId].pagination;

    if (!silent && stickToBottom) {
      await scrollToBottom(true);
    } else if (stickToBottom) {
      await scrollToBottom();
    }
  } catch (e: any) {
    // اختياري: خزّن رسالة خطأ
    // error.value = e?.message || "Failed to refresh messages";
  }
}


// Watch activeRoomId to join/leave rooms
watch(
  activeRoomId,
  async (newId, oldId) => {
    if (oldId) {
      leaveRoom(oldId);
    }

    if (newId) {
      joinRoom(newId);
    }
  }
);

// Set up socket listener on mount
onMounted(() => {
  onNewMessage(async (data) => {
    const roomId = data.room_id;
    if (!roomId) return;

    // Only process messages for the active room
    if (activeRoomId.value && roomId !== activeRoomId.value) return;

    const currentUserId = authStore.authUser?.id;

    const normalized: Message = {
      id: data.id || Date.now(),
      sender_id: data.sender_id,
      is_sender: data.sender_id === currentUserId ? 1 : 0,
      body: data.content || data.message || data.body || "",
      type: data.type || "text",
      duration: data.duration || 0,
      name: data.name || "",
      created_at: data.created_at || data.date || "",
      avatar: data.avatar || "",
    };

    if (!messagesByRoom.value[roomId]) {
      messagesByRoom.value[roomId] = { items: [], pagination: null };
    }

    messagesByRoom.value[roomId].items = dedupeMessages([
      ...(messagesByRoom.value[roomId].items || []),
      normalized,
    ]);

    await scrollToBottom();
  });
});


// ✅ (اختياري ومهم) لما السوكت يعمل reconnect اعمل refresh للرسائل
if (import.meta.client) {
  socket?.off("connect"); // يمنع تكرار الـ listener مع HMR
  socket?.on("connect", () => {
    // لو عندك الدالة دي
    refreshActiveRoomMessages(true);
  });
}


// ================================================ Socket Logic ============================================================

function makeTempId() {
  // رقم سالب عشان مايتعارضش مع ids اللي جاية من السيرفر (غالبًا موجبة)
  return -Math.floor(Date.now() + Math.random() * 1000);
}

// async function sendCurrentMessage() {
//   const roomId = activeRoomId.value;
//   const text = newMessageText.value.trim();
//   if (!roomId || !text || sending.value) return;

//   sending.value = true;

//   // ✅ ضيف في الـ UI فورًا
//   const tempId = makeTempId();
//   const optimistic: Message = {
//     id: tempId,
//     sender_id: 0,          // مش مهم لو UI بيستخدم is_sender
//     is_sender: 1,
//     body: text,
//     type: "text",
//     duration: 0,
//     name: "",
//     created_at: t("chat.now") || "الآن",
//     avatar: "",
//   };

//   if (!messagesByRoom.value[roomId]) {
//     messagesByRoom.value[roomId] = { items: [], pagination: null };
//   }

//   messagesByRoom.value[roomId].items = dedupeMessages([
//     ...messagesByRoom.value[roomId].items,
//     optimistic,
//   ]);

//   newMessageText.value = "";
//   await scrollToBottom(true);

//   try {
//     // ✅ ابعت بالسوكيت
//     // لو عندك event مختلف عدّله في useChatSocket EVENTS.SEND_MESSAGE
//     // payload المتوقع غالبًا:
//     // { room_id, body, type }
//     const payload = { room_id: roomId, body: text, type: "text" };

//     // لو useChatSocket عندك فيه sendMessage:
//     // sendMessage(payload)

//     // لو عايز ACK (أفضل) — socket.emit مع callback:
//     const { socket, EVENTS } = useChatSocket();
//     if (socket?.connected) {
//       socket.emit(EVENTS.SEND_MESSAGE, payload, async (serverMsg: any) => {
//         // لو السيرفر بيرجع الرسالة بعد الإرسال
//         if (serverMsg?.id) {
//           const list = messagesByRoom.value[roomId].items || [];
//           messagesByRoom.value[roomId].items = list.map((m) =>
//             m.id === tempId
//               ? {
//                 ...m,
//                 id: serverMsg.id,
//                 created_at: serverMsg.created_at ?? m.created_at,
//                 avatar: serverMsg.avatar ?? m.avatar,
//               }
//               : m
//           );
//         } else {
//           // لو مفيش رجوع واضح… اعمل refresh خفيف
//           await refreshActiveRoomMessages(true);
//         }
//       });
//     } else {
//       // لو السوكت مش متصل
//       await refreshActiveRoomMessages(true);
//     }
//   } catch {
//     // فشل الإرسال → refresh
//     await refreshActiveRoomMessages(true);
//   } finally {
//     sending.value = false;
//   }
// }



async function sendCurrentMessage() {
  const roomId = activeRoomId.value;
  const receiverId = activeReceiverId.value;
  const text = newMessageText.value.trim();

  if (!text || !roomId || !receiverId || sending.value) return;

  sending.value = true;
  const currentUserId = authStore.authUser?.id;

  // Add optimistic message to UI immediately
  const tempId = makeTempId();
  const optimisticMessage: Message = {
    id: tempId,
    sender_id: currentUserId || 0,
    is_sender: 1,
    body: text,
    type: "text",
    duration: 0,
    name: "",
    created_at: t("chat.now") || "Now",
    avatar: "",
  };

  if (!messagesByRoom.value[roomId]) {
    messagesByRoom.value[roomId] = { items: [], pagination: null };
  }

  messagesByRoom.value[roomId].items = dedupeMessages([
    ...(messagesByRoom.value[roomId].items || []),
    optimisticMessage,
  ]);

  // Clear input and scroll
  newMessageText.value = "";
  await scrollToBottom(true);

  try {
    // Send via socket
    if (socket?.connected) {
      sendMessage({
        receiver_id: receiverId,
        receiver_type: "User",
        room_id: roomId,
        type: "text",
        body: text,
      });

      // Wait a bit then refresh to get the server's version
      setTimeout(() => {
        refreshActiveRoomMessages(true);
      }, 1000);
    } else {
      // Socket not connected, refresh to get latest messages
      console.warn('Socket not connected, refreshing messages');
      await refreshActiveRoomMessages(true);
    }
  } catch (err) {
    console.error('Error sending message:', err);
    // On error, refresh to sync with server
    await refreshActiveRoomMessages(true);
  } finally {
    sending.value = false;
  }
}

</script>


<template>
  <div class="h-screen bg-white flex justify-center p-4 md:p-10">
    <div class="w-full max-w-[95%] xl:max-w-[1600px] h-full flex gap-8">
      <!-- Sidebar - Contacts List -->
      <div class="w-1/3 hidden md:flex flex-col max-h-full">
        <h1 class="text-3xl font-bold mb-6 text-gray-800">{{ t('chat.title') }}</h1>
        <div class="flex-1 overflow-y-auto space-y-4 pl-2 custom-scrollbar">
          <!-- Loading State -->
          <div v-if="roomsLoading" class="flex justify-center items-center py-8">
            <div class="text-gray-500">{{ t('chat.loading') }}</div>
          </div>
          <!-- Error State -->
          <div v-else-if="error && rooms?.length === 0" class="flex flex-col justify-center items-center py-8 px-4">
            <div class="text-red-500 text-center mb-4">{{ error }}</div>
            <button @click="fetchRooms()"
              class="px-4 py-2 bg-[#148E84] text-white rounded-lg hover:bg-[#0f7a70] transition">
              {{ t('chat.retry') }}
            </button>
          </div>
          <!-- Empty State -->
          <div v-else-if="rooms?.length === 0" class="flex justify-center items-center py-8">
            <div class="text-gray-500 text-center">{{ t('chat.no_conversations') }}</div>
          </div>
          <!-- Contacts List -->
          <div v-for="room in rooms" :key="room.id" @click="openRoomFromRoomsList(room)" :class="[
            'rounded-xl p-4 flex items-center cursor-pointer transition-all duration-200',
            room.id === activeRoomId
              ? 'bg-[#148E84] text-white shadow-md transform scale-[1.02]'
              : 'bg-white hover:bg-gray-50 text-gray-800 border border-transparent hover:border-gray-200',
          ]">
            <div class="relative">
              <img :src="room.members[0].image" :class="[
                'w-12 h-12 rounded-full border-2 object-cover',
                room.id === activeRoomId
                  ? 'border-white'
                  : 'border-gray-200',
              ]" :alt="room.members[0].name" />
            </div>
            <div class="mr-3 flex-1 overflow-hidden">
              <div class="flex justify-between items-center mb-1">
                <h3 class="font-bold text-sm truncate">{{ room.members[0].name }}</h3>
                <span :class="[
                  'text-[10px]',
                  room.id === activeRoomId
                    ? 'text-gray-200'
                    : 'text-gray-400',
                ]">
                  {{ room.last_message_created_dt }}
                </span>
              </div>
              <p :class="[
                'text-xs truncate w-full opacity-90',
                room.id === activeRoomId
                  ? 'text-gray-100'
                  : 'text-gray-500',
              ]">
                {{ room.last_message_body }}
              </p>
            </div>
            <div v-if="room?.unread > 0 && room.id !== activeRoomId"
              class="w-5 h-5 bg-[#FF5A5F] rounded-full flex items-center justify-center text-white text-[10px] font-bold shadow-sm">
              {{ room?.unread }}
            </div>
          </div>
        </div>
      </div>

      <!-- Main Chat Window -->
      <div
        class="flex-1 bg-white border border-gray-100 rounded-[2.5rem] shadow-[0_10px_40px_-15px_rgba(0,0,0,0.1)] flex flex-col overflow-hidden relative max-h-full">
        <!-- Header -->
        <div class="p-6 border-b border-gray-50 flex justify-between items-center bg-white z-10">
          <div v-if="activeContact?.id" class="flex items-center">
            <img v-if="activeContact?.image" :src="activeContact?.image" :alt="activeContact?.name"
              class="w-10 h-10 rounded-full border border-gray-200 object-cover" />
            <div class="mr-3">
              <h2 class="font-bold text-gray-800 text-lg leading-none">
                {{ activeContact.name }}
              </h2>
              <div class="flex items-center gap-2 mt-1">

              </div>
            </div>
          </div>
          <div v-else class="flex items-center">
            <div class="w-10 h-10 rounded-full border border-gray-200 bg-gray-200"></div>
            <div class="mr-3">
              <h2 class="font-bold text-gray-800 text-lg leading-none">
                {{ t('chat.select_conversation') }}
              </h2>
            </div>
          </div>
          <!-- <div
            class="h-12 w-1.5 bg-gray-200 rounded-full opacity-50 absolute left-4 top-20 hidden md:block"
          ></div> -->
        </div>

        <!-- Messages Container -->
        <div ref="messagesListRef" class="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar bg-white ">
          <!-- Loading Messages -->
          <div v-if="roomLoading" class="flex justify-center items-center py-8">
            <div class="text-gray-500">{{ t('chat.loading_messages') }}</div>
          </div>
          <!-- Empty Messages -->
          <div v-else-if="!activeRoomId || activeMessages?.length === 0" class="flex justify-center items-center py-8">
            <div class="text-gray-500 text-center">{{ t('chat.no_messages') }}</div>
          </div>
          <!-- Messages List -->
          <div v-else-if="!roomLoading && activeMessages?.length" v-for="(message, index) in activeMessages"
            :key="message.id || index" :class="[
              'flex items-start ',
              message?.is_sender === 1 ? 'justify-end' : '',
            ]">
            <!-- Incoming Message -->
            <template v-if="message?.is_sender === 0">
              <div class="flex w-full items-start">
                <img :src="activeContact?.image || 'https://i.pravatar.cc/150?img=11'"
                  class="w-8 h-8 rounded-full ml-3 mt-1 object-cover" :alt="activeContact?.name || t('chat.user')" />
                <div class="flex flex-col items-start max-w-[75%]">
                  <div
                    class="bg-linear-to-r from-[#15c472] to-[#0A717E] text-white px-4 py-3 rounded-2xl rounded-tr-none text-sm leading-relaxed shadow-sm">
                    {{ message?.body }}
                  </div>
                  <span class="text-[10px] text-gray-300 mt-1 mr-1">{{ message?.created_at || t('chat.now') }}</span>
                </div>
              </div>
            </template>

            <!-- Outgoing Message -->
            <template v-else>
              <div class="flex items-end justify-end">
                <div class="flex flex-col items-start max-w-full">
                  <div :style="{ minWidth: 'max-content' }"
                    class="bg-[#F7F7F7] text-gray-800 px-4 py-3 rounded-2xl max-w-full rounded-tl-none text-sm leading-relaxed text-right border border-gray-100 shadow-sm">
                    {{ message?.body }}
                  </div>
                  <span class="text-[10px] text-gray-300 mt-1 mr-1">{{ message?.created_at || t('chat.now') }}</span>
                </div>
              </div>
            </template>
          </div>
        </div>

        <!-- Error Message -->
        <div v-if="error" class="px-6 py-2 bg-red-50 border-t border-red-200">
          <div class="text-red-600 text-sm">{{ error }}</div>
        </div>
        <!-- Input Area -->
        <div class="p-6 bg-white">
          <div class="relative border-t border-gray-100 pt-4 flex items-center gap-4">
            <input v-model="newMessageText" type="text" @keypress.enter="sendCurrentMessage"
              :disabled="!activeRoomId || sending"
              class="flex-1 bg-gray-50 border border-gray-200 text-gray-800 text-sm rounded-full focus:ring-[#148E84] focus:border-[#148E84] block p-4 pr-5 outline-none transition disabled:opacity-50 disabled:cursor-not-allowed"
              :placeholder="t('chat.type_message')" autocomplete="off" />
            <button @click="sendCurrentMessage"
              :disabled="!activeRoomId || sending || newMessageText?.trim()?.length === 0"
              class="bg-[#009688] cursor-pointer hover:bg-[#00796b] disabled:bg-gray-400 disabled:cursor-not-allowed text-white w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition transform active:scale-95 shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 transform -rotate-45 -translate-x-0.5 " fill="none"
                viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Custom Scrollbar */
.custom-scrollbar {
  scrollbar-width: thin; /* Firefox */
  scrollbar-gutter: stable; /* Reserve space for scrollbar */
  overflow-y: overlay; /* Overlay scrollbar (doesn't take width) */
}

.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #d1d5db;
  border-radius: 10px;
  transition: background 0.2s;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #9ca3af;
}

/* Animation for new messages */
.fade-in-up {
  animation: fadeInUp 0.3s ease-out forwards;
  opacity: 0;
  transform: translateY(10px);
}

@keyframes fadeInUp {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
