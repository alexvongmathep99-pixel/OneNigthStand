// ສ່ວນການ swiping
function like() {
  const currentUser = firebase.auth().currentUser;
  if (!currentUser) {
    alert("ກະລຸນາເຂົ້າສູ່ລະບົບກ່ອນ!");
    return;
  }

  const currentUserId = currentUser.uid;
  const card = document.getElementById('current-card');
  const userId = card.getAttribute('data-user-id'); // Get user ID from card

  if (!userId) {
    alert("ບໍ່ສາມາດດຶງຂໍ້ມູນຜູ້ໃຊ້ງານນີ້ໄດ້");
    return;
  }

  // ບັນທຶກຂໍ້ມູນການກົດ Like ໃນຖານຂໍ້ມູນ
  const db = firebase.firestore();
  const likesRef = db.collection('likes');

  // Check if current user already liked this user
  likesRef
    .where('fromUserId', '==', currentUserId)
    .where('toUserId', '==', userId)
    .get()
    .then(querySnapshot => {
      if (querySnapshot.empty) {
        // Add like to database
        return likesRef.add({
          fromUserId: currentUserId,
          toUserId: userId,
          timestamp: firebase.firestore.FieldValue.serverTimestamp()
        });
      } else {
        console.log("ຜູ້ໃຊ້ງານນີ້ໄດ້ກົດ Like ໄປແລ້ວ");
        return Promise.resolve();
      }
    })
    .then(() => {
      // Check if the other user liked current user
      return likesRef
        .where('fromUserId', '==', userId)
        .where('toUserId', '==', currentUserId)
        .get();
    })
    .then(querySnapshot => {
      if (!querySnapshot.empty) {
        // Match found!
        alert('ມີຄົນຖືກໃຈເຈົ້າຄືນ! 💖 ໄປເບິ່ງໃນຫ້ອງແຊດໄດ້ເລີຍ!');
        // Create match record
        return db.collection('matches').add({
          userId1: currentUserId,
          userId2: userId,
          timestamp: firebase.firestore.FieldValue.serverTimestamp()
        });
      }
    })
    .catch(error => {
      console.error("Error handling like:", error);
      alert("ເກີດຂໍ້ຜິດພາດໃນການບັນທຶກຂໍ້ມູນ");
    });

  // Move card off screen
  card.style.transform = 'translateX(100vw) rotate(15deg)';
  card.style.transition = 'transform 0.5s ease, opacity 0.5s ease';
  card.style.opacity = '0';

  setTimeout(() => {
    // Load next user
    loadNextUser();
  }, 500);
}

function skip() {
  const card = document.getElementById('current-card');
  card.style.transform = 'translateX(-100vw) rotate(-15deg)';
  card.style.transition = 'transform 0.5s ease, opacity 0.5s ease';
  card.style.opacity = '0';

  setTimeout(() => {
    // Load next user
    loadNextUser();
  }, 500);
}

// ສ່ວນການຄົ້ນຫາຜູ້ໃຊ້ງານ
const db = firebase.firestore();

// ຄົ້ນຫາຜູ້ໃຊ້ງານ
function searchUsers() {
  const searchInput = document.getElementById("search-input").value.trim();
  const resultsDiv = document.getElementById("search-results");

  if (!searchInput) {
    resultsDiv.innerHTML = "";
    return;
  }

  // ຄົ້ນຫາຜູ້ໃຊ້ງານຕາມຊື່
  db.collection("users")
    .where("name", ">=", searchInput)
    .where("name", "<=", searchInput + "\uf8ff")
    .get()
    .then(snapshot => {
      resultsDiv.innerHTML = ""; // ລົບຜົນໄດ້ຮັບເກົ່າອອກ

      if (snapshot.empty) {
        resultsDiv.innerHTML = "<p>ບໍ່ພົບຜູ້ໃຊ້ງານ</p>";
        return;
      }

      snapshot.forEach(doc => {
        const userData = doc.data();
        // ບໍ່ສະແດງຜູ້ໃຊ້ງານຕົນເອງ
        if (userData.uid === firebase.auth().currentUser.uid) return;

        const userElement = document.createElement("div");
        userElement.classList.add("search-result-item");
        userElement.innerHTML = `
          <img src="${userData.profilePic || 'https://via.placeholder.com/50'}" alt="ຮູບຜູ້ໃຊ້">
          <div class="search-result-item-info">
            <h3>${userData.name}</h3>
            <p>${userData.age ? 'ອາຍຸ: ' + userData.age : ''} | ${userData.location || ''}</p>
          </div>
          <div class="search-result-item-actions">
            <button onclick="startChat('${doc.id}')">ແຊ້ດກັບ</button>
          </div>
        `;
        resultsDiv.appendChild(userElement);
      });
    })
    .catch(error => {
      console.error("ເກີດຂໍ້ຜິດພາດໃນການຄົ້ນຫາຜູ້ໃຊ້ງານ:", error);
      resultsDiv.innerHTML = "<p>ເກີດຂໍ້ຜິດພາດໃນການຄົ້ນຫາ</p>";
    });
}

// ເລີ່ມແຊ້ດກັບຜູ້ໃຊ້ງານ
function startChat(userId) {
  window.location.href = `chat.html?toUser=${userId}`;
}