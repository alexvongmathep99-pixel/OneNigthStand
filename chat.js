// ສ້າງ collection ແລະ document ສຳລັບແຊ້ດ
const db = firebase.firestore();

// ດຶງຂໍ້ມູນຜູ້ໃຊ້ງານອື່ນ (ໃນກໍລະນີນີ້ຂ້ອຍໃຊ້ UID ຕົວຢ່າງ)
function getOtherUserId() {
  // ໃນກໍລະນີທີ່ເຈົ້າມີລາຍຊື່ຜູ້ໃຊ້ງານທີ່ຕ້ອງການແຊ້ດ
  // ເຊັ່ນ: ຈາກການກົດຖືກໃຈໃນໜ້າ swiping
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get('toUser'); // ກຳນົດ UID ຂອງຜູ້ໃຊ້ງານທີ່ຕ້ອງການແຊ້ດ
}

// ສ້າງຊື່ collection ສຳລັບແຊ້ດສ່ວນຕົວ
function getPrivateChatId() {
  const currentUser = firebase.auth().currentUser;
  if (!currentUser) {
    console.error("ຜູ້ໃຊ້ບໍ່ໄດ້ເຂົ້າສູ່ລະບົບ");
    return null;
  }
  const currentUserId = currentUser.uid;
  const otherUserId = getOtherUserId();
  if (!otherUserId) {
    console.error("ບໍ່ພົບຜູ້ໃຊ້ງານທີ່ຕ້ອງການແຊ້ດ");
    return null;
  }
  // ສ້າງຊື່ collection ທີ່ດຽວກັນສຳລັບທັງສອງຜູ້ໃຊ້
  return [currentUserId, otherUserId].sort().join('_');
}

// ດຶງຂໍ້ຄວາມຈາກຖານຂໍ້ມູນ
function loadMessages() {
  const messagesDiv = document.getElementById("messages");
  const chatId = getPrivateChatId();

  if (!chatId) {
    alert("ບໍ່ພົບຜູ້ໃຊ້ງານທີ່ຕ້ອງການແຊ້ດ");
    return;
  }

  db.collection(`private_chats/${chatId}/messages`)
    .orderBy("timestamp")
    .onSnapshot(snapshot => {
      messagesDiv.innerHTML = ""; // ລົບຂໍ້ຄວາມເກົ່າອອກ
      snapshot.forEach(doc => {
        const message = doc.data();
        const messageElement = document.createElement("div");
        messageElement.classList.add("message");
        messageElement.classList.add(message.sentBy === firebase.auth().currentUser.uid ? "sent" : "received");
        messageElement.textContent = message.text;
        messagesDiv.appendChild(messageElement);
      });
      // ເລື່ອນໄປລຸ່ມສຸດ
      messagesDiv.scrollTop = messagesDiv.scrollHeight;
    });
}

// ສົ່ງຂໍ້ຄວາມ
function sendMessage() {
  const input = document.getElementById("message-input");
  const text = input.value.trim();
  if (!text) return;

  const user = firebase.auth().currentUser;
  const chatId = getPrivateChatId();

  if (!chatId) {
    alert("ບໍ່ພົບຜູ້ໃຊ້ງານທີ່ຕ້ອງການແຊ້ດ");
    return;
  }

  db.collection(`private_chats/${chatId}/messages`).add({
    text: text,
    sentBy: user.uid,
    timestamp: firebase.firestore.FieldValue.serverTimestamp()
  });

  input.value = "";
}