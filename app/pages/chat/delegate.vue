<template>
  <div class="chat-container">
    <!-- Messages Area -->
    <div ref="messagesArea" class="messages-area" @scroll="handleScroll">
      <div v-for="message in messages" :key="message.id" class="message">
        <div :class="['message-content', message.sender_id === authStore.authUser?.id ? 'sent' : 'received']">
          <template v-if="message.type === 'text'">
            <p>{{ message.body }}</p>
          </template>
          <template v-else-if="message.type === 'image'">
            <img :src="message.body" alt="Image" />
          </template>
          <template v-else-if="message.type === 'file'">
            <a :href="message.body" target="_blank">{{ message.body }}</a>
          </template>
          <template v-else-if="message.type === 'sound'">
            <audio controls>
              <source :src="message.body" type="audio/webm">
            </audio>
          </template>
        </div>
      </div>
    </div>

    <!-- Input Area -->
    <div class="input-area">
      <!-- File Preview -->
      <div v-if="imageSrc" class="file-preview">
        <img v-if="fileType === 'image'" :src="imageSrc" alt="Preview" />
        <div v-else>{{ imageName }}</div>
        <button @click="removeFile">✕</button>
      </div>

      <!-- Input Controls -->
      <div class="input-controls">
        <input
          type="file"
          ref="uploaderMain"
          @change="handleFile"
          style="display: none"
          accept="*"
        />
        <button @click="uploaderMain.click()">📎</button>
        
        <button v-if="!isRecording" @click="startRecording">🎤</button>
        <button v-else @click="stopRecording" class="recording">⏹️</button>

        <textarea
          v-model="inputVal"
          ref="textref"
          @keydown.enter.prevent="sendMessage"
          @keydown.shift.enter.prevent="newline"
          placeholder="Type a message..."
        />
        
        <button @click="sendMessage" :disabled="btnLoad">
          {{ btnLoad ? '⏳' : '📤' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
const { t } = useI18n();
const { $fetchAPI } = useFetchAPI();
const authStore = useAuthStore();
const route = useRoute();
const toast = useToast();

// Socket Connection using centralized plugin & composable
const { socket, joinRoom, leaveRoom, sendMessage: sendSocketMessage, onNewMessage } = useChatSocket();

const uploaderMain = ref(null);
const receiver_id = ref(null);
const inputVal = ref(null);
const messagesArea = ref(null);
const textref = ref(null);
const messages = ref([]);
const btnLoad = ref(false);
const imageSrc = ref(null);
const imageName = ref(null);
const fullFile = ref(null);
const fileType = ref(null);

const isRecording = ref(false);
const mediaRecorder = ref(null);
const recordedChunks = ref([]);

const pagination = ref({
  current_page: 1,
  next_page_url: null,
  total_pages: 1,
  loading: false,
});

const currentPage = ref(1);

const handleFile = (e) => {
  const file = e.target.files[0];
  imageSrc.value = URL.createObjectURL(file);
  imageName.value = file.name;
  fullFile.value = file;
  const type = file.type.split('/')[0];
  if (type == 'image') fileType.value = 'image';
  else fileType.value = 'file';
};

const removeFile = () => {
  imageSrc.value = null;
  imageName.value = null;
  fullFile.value = null;
  fileType.value = null;
  uploaderMain.value.value = null;
};

const startRecording = async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorder.value = new MediaRecorder(stream);
    recordedChunks.value = [];

    mediaRecorder.value.ondataavailable = (e) => {
      if (e.data.size > 0) {
        recordedChunks.value.push(e.data);
      }
    };

    mediaRecorder.value.onstop = async () => {
      const blob = new Blob(recordedChunks.value, { type: 'audio/webm' });
      const file = new File([blob], 'recorded_audio.webm', { type: 'audio/webm' });

      const fd = new FormData();
      fd.append('file', file);
      fd.append('type', 'sound');

      btnLoad.value = true;

      const { data } = await $fetchAPI('upload-file', {
        method: 'POST',
        body: fd
      });

      if (data.key === 'success') {
        sendMessageToSocket(data.data.name, 'sound');
      } else {
        toast.add({ severity: 'error', summary: t('messages.error_happened'), detail: data.msg, life: 3000 });
      }

      btnLoad.value = false;
    };

    mediaRecorder.value.start();
    isRecording.value = true;
  } catch (err) {
    console.error('Recording error:', err);
  }
};

const stopRecording = () => {
  if (mediaRecorder.value && mediaRecorder.value.state !== 'inactive') {
    mediaRecorder.value.stop();
    isRecording.value = false;
  }
};

function sendMessageToSocket(body, type) {
  sendSocketMessage({
    receiver_id: receiver_id.value,
    receiver_type: 'Delegate',
    room_id: parseInt(route.query.id),
    type: type,
    body: body,
  });
}

const sendImage = async () => {
  btnLoad.value = true;
  const fd = new FormData();
  fd.append('file', fullFile.value);
  fd.append('type', fileType.value);

  const { data } = await $fetchAPI('upload-file', {
    method: 'POST',
    body: fd
  });

  if (data.key === 'success') {
    sendMessageToSocket(data.data.name, fileType.value);
    btnLoad.value = false;
    removeFile();
    scrollToBottom();
  } else {
    btnLoad.value = false;
    toast.add({ severity: 'error', summary: t('messages.error_happened'), detail: data.msg, life: 3000 });
  }
};

const sendMessage = async () => {
  if (inputVal.value) {
    sendMessageToSocket(inputVal.value, 'text');
  }
  if (fullFile.value) {
    sendImage();
  }
  inputVal.value = '';
  uploaderMain.value.value = null;
  setTimeout(() => {
    scrollToBottom();
  }, 100);
};

function scrollToBottom() {
  const el = messagesArea.value;
  if (el) el.scrollBy(0, 100000);
}

const handleScroll = () => {
  const el = messagesArea.value;
  if (!el || pagination.value.loading) return;

  if (el.scrollTop < 5 && currentPage.value < pagination.value.total_pages) {
    const nextPage = currentPage.value + 1;
    getRoomMessages(nextPage, true);
  }
};

function newline() {
  inputVal.value += '\n';
}

import { nextTick } from 'vue';

const getRoomMessages = async (page = 1, append = false) => {
  pagination.value.loading = true;

  let previousHeight = 0;
  if (append && messagesArea.value) {
    previousHeight = messagesArea.value.scrollHeight;
  }

  const { data } = await $fetchAPI(`single-room?room_id=${route.query.id}&page=${page}`, {
    method: 'GET'
  });

  if (data.key === 'success') {
    const newMessages = data.data.room.messages.reverse();

    if (append) {
      messages.value = [...newMessages, ...messages.value];
      
      await nextTick();
      const newHeight = messagesArea.value.scrollHeight;
      messagesArea.value.scrollTop = newHeight - previousHeight;
    } else {
      messages.value = newMessages;
      
      setTimeout(() => {
        scrollToBottom();
      }, 100);
    }

    receiver_id.value = data.data.room.seconduser_id;
    currentPage.value = data.data.room.pagination.current_page;
    pagination.value.total_pages = data.data.room.pagination.total_pages;
  }

  pagination.value.loading = false;
};

// Socket Event Listeners
onNewMessage((data) => {
  messages.value.push(data);
  setTimeout(() => {
    scrollToBottom();
  }, 100);
});

// Reconnection handling
if (socket) {
  socket.off("connect");
  socket.on("connect", () => {
    joinRoom(parseInt(route.query.id));
    getRoomMessages(1, false);
  });
}

onMounted(() => {
  // Join chat room
  joinRoom(parseInt(route.query.id));
  
  // Get initial messages
  getRoomMessages();

  setTimeout(() => {
    scrollToBottom();
  }, 1500);

  if (messagesArea.value) {
    messagesArea.value.addEventListener("scroll", handleScroll);
  }
});

onUnmounted(() => {
  // Leave room when component unmounts
  leaveRoom(parseInt(route.query.id));
  
  if (messagesArea.value) {
    messagesArea.value.removeEventListener("scroll", handleScroll);
  }
});
</script>

<style scoped>
.chat-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  max-width: 100%;
}

.messages-area {
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
  background: #f5f5f5;
}

.message {
  margin-bottom: 1rem;
}

.message-content {
  padding: 0.5rem 1rem;
  border-radius: 8px;
  max-width: 70%;
}

.message-content.sent {
  background: #007bff;
  color: white;
  margin-left: auto;
}

.message-content.received {
  background: white;
}

.input-area {
  padding: 1rem;
  background: white;
  border-top: 1px solid #ddd;
}

.file-preview {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.5rem;
  background: #f0f0f0;
  margin-bottom: 0.5rem;
  border-radius: 4px;
}

.file-preview img {
  max-width: 100px;
  max-height: 100px;
}

.input-controls {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.input-controls textarea {
  flex: 1;
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  resize: none;
  max-height: 100px;
}

.input-controls button {
  padding: 0.5rem;
  background: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.input-controls button:hover {
  background: #0056b3;
}

.input-controls button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.recording {
  background: #dc3545 !important;
  animation: pulse 1s infinite;
}

@keyframes pulse {
  0% { opacity: 1; }
  50% { opacity: 0.5; }
  100% { opacity: 1; }
}
</style>
