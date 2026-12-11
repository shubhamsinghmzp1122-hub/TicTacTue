import { doc, setDoc, updateDoc, getDoc, getDocs, deleteDoc, onSnapshot, collection, query, where, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";
import { ref, onValue } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-database.js";
import { db, auth, rtdb } from "./firebase.js";
import { menuClickSound } from "./audio.js";
import { getRankBadge, formatRankHTML } from "./badges.js";

let socialHooks = {};
export function setupSocial(hooks) {
  socialHooks = hooks;
}

let myUID = "LOADING...";
let currentSearchedUID = "";

export function getMyUID() { return myUID; }
export function setMyUID(uid) { myUID = uid; }

document.getElementById('searchPlayerBtn').onclick = async () => {
    menuClickSound(); const searchInput = document.getElementById('searchUidInput'); const searchUid = searchInput.value.trim(); const resultText = document.getElementById('searchResultText');
    const showError = (msg) => { searchInput.value = ''; document.getElementById('searchedProfileModal').style.display = 'none'; resultText.style.display = 'block'; resultText.innerHTML = msg; setTimeout(() => { resultText.style.display = 'none'; }, 2000); };
    if (searchUid.length !== 5) { showError("<span style='color: #ff0055;'>❌ Sirf 5-Digit UID dal bhai!</span>"); return; }
    if (searchUid === myUID) { showError("<span style='color: #ffcc00;'>⚠️ Ye tera hi UID hai bhai!</span>"); return; }
    resultText.style.display = 'block'; resultText.innerHTML = "<span style='color: #00ffff;'>Searching Radar... ⏳</span>";

    try {
        const q = query(collection(db, "users"), where("gameUID", "==", searchUid)); const querySnapshot = await getDocs(q);
        if (querySnapshot.empty) { showError("<span style='color: #ff0055;'>❌ Player Not Found!</span>"); } else {
            resultText.style.display = 'none'; searchInput.value = ''; 
            const pData = querySnapshot.docs[0].data(); let pLevel = pData.level || 1;
            document.getElementById('searchNameDisplay').innerText = pData.playerName || "GUEST"; document.getElementById('searchUidDisplay').innerText = pData.gameUID; document.getElementById('searchLevelDisplay').innerText = pLevel; document.getElementById('searchWinsDisplay').innerText = (pData.matchesWon || 0) + ' 🏆';
            currentSearchedUID = pData.gameUID; const reqBtn = document.getElementById('sendRequestBtn'); const rmvBtn = document.getElementById('removeFriendBtnCard');
            reqBtn.innerText = "➕ SEND REQUEST"; reqBtn.style.background = "#ff00ff"; reqBtn.style.boxShadow = "0 0 15px #ff00ff"; reqBtn.disabled = false; reqBtn.style.display = 'block'; rmvBtn.style.display = 'none'; 
            
            try {
                const friendCheckSnap = await getDoc(doc(db, "users", myUID, "friends", currentSearchedUID));
                if (friendCheckSnap.exists()) { reqBtn.style.display = 'none'; rmvBtn.style.display = 'block'; rmvBtn.onclick = () => showRemoveConfirm(currentSearchedUID, pData.playerName || "GUEST"); }
            } catch(e) { console.log(e); }
            const { rName, rColor, rSvg } = getRankBadge(pLevel);

            const sBadge = document.getElementById('searchBadgeDisplay'); sBadge.innerHTML = rName; sBadge.style.color = rColor; sBadge.style.textShadow = `0 0 15px ${rColor}`;
            const sIcon = document.getElementById('searchMainIcon'); sIcon.innerHTML = rSvg; sIcon.style.filter = `drop-shadow(0 0 20px ${rColor})`;
            document.getElementById('searchedProfileModal').style.display = 'flex';
        }
    } catch (error) { showError("<span style='color: #ff0055;'>❌ Server Error!</span>"); console.log(error); }
};

document.getElementById('sendRequestBtn').onclick = async () => {
    menuClickSound(); const btn = document.getElementById('sendRequestBtn'); btn.innerText = "⏳ SENDING..."; btn.disabled = true;
    try {
        const requestDocId = myUID + "_" + currentSearchedUID;

        await setDoc(doc(db, "friend_requests", requestDocId), { fromUID: myUID, fromName: socialHooks.getPlayerName(), toUID: currentSearchedUID, status: "pending", timestamp: serverTimestamp() });
        window.sentRequestsCache = window.sentRequestsCache || {};
        window.sentRequestsCache[currentSearchedUID] = true; // 🔥 Instant cache update
        btn.innerText = "✅ SENT!"; btn.style.background = "#00ff4d"; btn.style.boxShadow = "0 0 15px #00ff4d";

        setTimeout(() => { document.getElementById('searchedProfileModal').style.display = 'none'; }, 1500);
    } catch (error) { console.log("Request Error: ", error); btn.innerText = "❌ ERROR!"; btn.disabled = false; }
};

// 🔥 NAYA: Background Sync wala Friend Request System
window.loadFriendRequests = function() {
    const reqBox = document.getElementById('contentRequests'); 
    const q = query(collection(db, "friend_requests"), where("toUID", "==", myUID), where("status", "==", "pending"));
    
    // onSnapshot apne aap background mein data lata rahega bina kisi button dabaye!
    onSnapshot(q, (snapshot) => {
        if(snapshot.empty) { reqBox.innerHTML = "<p style='color:#aaa; margin-top:110px;'>No new requests 😴</p>"; return; }
        let html = "";
        snapshot.forEach(docSnap => {
            const req = docSnap.data(); const docId = docSnap.id;
            html += `<div style="background: rgba(0,0,0,0.8); border: 1px solid #ff00ff; border-radius: 8px; padding: 10px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 0 10px rgba(255,0,255,0.2);">
                <div style="text-align: left;"><div style="color:#fff; font-weight:bold; font-size:16px; text-transform:uppercase;">${req.fromName}</div><div style="color:#aaa; font-size:12px; letter-spacing:1px;">UID: ${req.fromUID}</div></div>
                <div style="display: flex; gap: 8px;">
                    <button onclick="handleRequest('${docId}', 'accepted', '${req.fromUID}', '${req.fromName}')" style="background:#00ff4d; color:#000; border:none; padding:8px 12px; border-radius:5px; font-weight:bold; cursor:pointer; font-size:14px; box-shadow: 0 0 10px #00ff4d;">✅</button>
                    <button onclick="handleRequest('${docId}', 'rejected', '${req.fromUID}', '${req.fromName}')" style="background:#ff0055; color:#fff; border:none; padding:8px 12px; border-radius:5px; font-weight:bold; cursor:pointer; font-size:14px; box-shadow: 0 0 10px #ff0055;">❌</button>
                </div></div>`;
        });
        reqBox.innerHTML = html;
    }, (error) => { console.log("Request Fetch Error: ", error); });
};

if(window.friendUnsubs) window.friendUnsubs.forEach(u => u());
window.friendUnsubs = [];

// FRIEND LIST
// 🔥 NAYA: Background Sync wali Friend List (Instant Load)
window.loadMyFriends = function() {
    const friendBox = document.getElementById('contentMyFriends'); 
    friendBox.style.display = 'flex'; friendBox.style.flexDirection = 'column';
    
    // onSnapshot apne aap background mein dosto ka data track karega
    onSnapshot(collection(db, "users", myUID, "friends"), (snapshot) => {
        if(window.friendUnsubs) { window.friendUnsubs.forEach(u => u()); window.friendUnsubs = []; }
        if(snapshot.empty) { friendBox.innerHTML = "<p style='color:#aaa; margin-top:110px; order: 0;'>No friends yet 😢<br><span style='font-size:12px;'>Search UID to add!</span></p>"; return; }
        
        let html = ""; const friendIDs = snapshot.docs.map(docSnap => docSnap.id);
        friendIDs.forEach(fid => {
            html += `<div id="friendBox_${fid}" style="order: 1; background: rgba(0,0,0,0.8); border: 1px solid #00ffff; border-radius: 8px; padding: 8px 12px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 0 10px rgba(0,255,255,0.2); transition: order 0.3s, background 0.3s;">
                <div style="text-align: left; cursor: pointer; flex: 1;" onclick="viewPlayerCard('${fid}', true)">
                    <div style="color:#00ffff; font-weight:bold; font-size:16px; text-transform:uppercase; text-shadow:0 0 5px #00ffff;"><span id="fName_${fid}">LOADING...</span></div>
                    <div style="color:#aaa; font-size:12px; letter-spacing:1px; font-weight:bold; display:flex; align-items:center; gap:6px;">Lv. <span id="fLevel_${fid}">-</span><span id="fStatusDot_${fid}" style="width:10px; height:10px; border-radius:50%; background:#555; display:inline-block; transition: 0.3s;"></span></div>
                </div>
                <button id="fInviteBtn_${fid}" class="btn" style="display:none; margin:0 0 0 10px; padding:5px 12px; font-size:13px; background:#00ffff !important; color:#000 !important; border:none; border-radius:5px; font-weight: bold; box-shadow:0 0 8px #00ffff; cursor: pointer;" onclick="event.stopPropagation(); sendMatchInvite('${fid}', document.getElementById('fName_${fid}').innerText)">➕ PLAY</button>
            </div>`;
        });
        friendBox.innerHTML = html;

        friendIDs.forEach(fid => {

            const unsubFS = onSnapshot(query(collection(db, "users"), where("gameUID", "==", fid)), (querySnapshot) => {
                if(!querySnapshot.empty) {
                    const data = querySnapshot.docs[0].data();
                    
                    window.globalPlayersCache = window.globalPlayersCache || {};
                    window.globalPlayersCache[fid] = data; 
                    
                    // 🔥 NAYA: Friend ka rank bhi chup-chaap background me nikal kar RAM me daal do!
                    let fWins = data.matchesWon || 0;
                    if (fWins >= 10) {
                        getDocs(query(collection(db, "users"), where("matchesWon", ">", fWins))).then(snapRank => {
                            data.cachedRank = snapRank.size + 1;
                            window.globalPlayersCache[fid] = data; // Update cache with rank
                        }).catch(e=>{});
                    } else {
                        data.cachedRank = "-";
                        window.globalPlayersCache[fid] = data;
                    }
                    
                    const nameEl = document.getElementById(`fName_${fid}`); const levelEl = document.getElementById(`fLevel_${fid}`);

                    if(nameEl) nameEl.innerText = data.playerName || 'GUEST'; if(levelEl) levelEl.innerText = data.level || 1;
                }
            });
            window.friendUnsubs.push(unsubFS);

            const statusRef = ref(rtdb, '/status/' + fid);
            const unsubRTDB = onValue(statusRef, (snap) => {
                const state = snap.val();
                const statusDot = document.getElementById(`fStatusDot_${fid}`); const inviteBtn = document.getElementById(`fInviteBtn_${fid}`); const friendRow = document.getElementById(`friendBox_${fid}`); 
                if(statusDot && inviteBtn && friendRow) {
                    if(state === 'online') { statusDot.style.display = 'none'; inviteBtn.style.display = 'block'; friendRow.style.order = "-1"; } 
                    else if (state === 'busy') { statusDot.style.display = 'inline-block'; statusDot.style.background = '#00ff4d'; statusDot.style.boxShadow = '0 0 8px #00ff4d'; inviteBtn.style.display = 'none'; friendRow.style.order = "0"; } 
                    else { statusDot.style.display = 'inline-block'; statusDot.style.background = '#555'; statusDot.style.boxShadow = 'none'; inviteBtn.style.display = 'none'; friendRow.style.order = "1"; }
                }
            });
            window.friendUnsubs.push(() => unsubRTDB()); 
        });
    });
};

// ⭐ FRIEND LIST SE PLAYER CARD OPEN KARNE KA FUNCTION (FIXED) ⭐
let isCardOpenedFromFriendList = false; 
window.viewPlayerCard = async (uid, fromFriendList = false) => {
    menuClickSound();
    document.getElementById('friendsModal').style.display = 'none'; 
    
    try {
        // 1. RAM SE DATA UTHAO (0 Delay)
        window.globalPlayersCache = window.globalPlayersCache || {};
        let pData = window.globalPlayersCache[uid];
        
        if (!pData) {
            const q = query(collection(db, "users"), where("gameUID", "==", uid)); 
            const querySnapshot = await getDocs(q);
            if (!querySnapshot.empty) pData = querySnapshot.docs[0].data();
        }
        
        if (pData) {
            let pLevel = pData.level || 1;
            let opponentWins = pData.matchesWon || 0;
            
            document.getElementById('searchNameDisplay').innerText = pData.playerName || "GUEST"; 
            document.getElementById('searchUidDisplay').innerText = pData.gameUID; 
            document.getElementById('searchLevelDisplay').innerText = pLevel; 
            document.getElementById('searchWinsDisplay').innerText = opponentWins + ' 🏆';
            currentSearchedUID = pData.gameUID; 

            const { rName, rColor, rSvg } = getRankBadge(pLevel);

            const sBadge = document.getElementById('searchBadgeDisplay'); 
            sBadge.innerHTML = rName; sBadge.style.color = rColor; sBadge.style.textShadow = `0 0 15px ${rColor}`;
            const sIcon = document.getElementById('searchMainIcon'); 
            sIcon.innerHTML = rSvg; sIcon.style.filter = `drop-shadow(0 0 20px ${rColor})`;

            // 3. AB MODAL KHOLO! (Rank set hone ke baad)
            document.getElementById('searchedProfileModal').style.display = 'flex';

            // 4. INSTANT BUTTON LOGIC (Database await hata diya, DOM Check laga diya)
            const reqBtn = document.getElementById('sendRequestBtn'); 
            const rmvBtn = document.getElementById('removeFriendBtnCard');
            
            if (fromFriendList) {
                reqBtn.style.display = 'none'; 
                rmvBtn.style.display = 'block'; 
                rmvBtn.onclick = () => showRemoveConfirm(currentSearchedUID, pData.playerName || "GUEST");
                isCardOpenedFromFriendList = true;
            } else {
                isCardOpenedFromFriendList = false;
                
                // 🔥 SMART TRICK: RAM/DOM me check kar lo ki woh friend list me already render hai kya
                let isAlreadyFriend = document.getElementById('friendBox_' + uid) !== null;
                
                if (isAlreadyFriend) {
                    reqBtn.innerText = "🤝 ALREADY FRIENDS"; 
                    reqBtn.style.background = "#222"; 
                    reqBtn.style.border = "1px solid #00ffff";
                    reqBtn.style.color = "#00ffff";
                    reqBtn.style.boxShadow = "none";
                    reqBtn.disabled = true;
                    reqBtn.style.display = 'block';
                    rmvBtn.style.display = 'none';
                } else {
                    // 🔥 INSTANT DIRECT BUTTON (Zero Delay, "CHECKING..." Permanently Removed!)
                    window.sentRequestsCache = window.sentRequestsCache || {};
                    let isRequestSent = window.sentRequestsCache[uid] || window.sentRequestsCache[currentSearchedUID];
                    
                    if (isRequestSent) {
                        reqBtn.innerText = "📩 REQUEST SENT"; 
                        reqBtn.style.background = "rgba(0, 204, 255, 0.15)"; 
                        reqBtn.style.border = "1px solid #00ccff";
                        reqBtn.style.color = "#00ccff";
                        reqBtn.style.boxShadow = "none";
                        reqBtn.disabled = true;
                    } else {
                        reqBtn.innerText = "➕ SEND REQUEST"; 
                        reqBtn.style.background = "#ff00ff";
                        reqBtn.style.border = "none";
                        reqBtn.style.color = "#fff";
                        reqBtn.style.boxShadow = "0 0 15px #ff00ff";
                        reqBtn.disabled = false;
                    }
                    reqBtn.style.display = 'block';
                    rmvBtn.style.display = 'none';
                }
            }
            if (pData.cachedRank) {
                document.getElementById('searchRankDisplay').innerHTML = formatRankHTML(pData.cachedRank);
            } else if (opponentWins < 10) {
                document.getElementById('searchRankDisplay').innerText = "-";
            } else {
                document.getElementById('searchRankDisplay').innerText = "Loading...";
                getDocs(query(collection(db, "users"), where("matchesWon", ">", opponentWins))).then(snapRank => {
                    document.getElementById('searchRankDisplay').innerHTML = formatRankHTML(snapRank.size + 1);
                }).catch(e => { document.getElementById('searchRankDisplay').innerText = "?"; });
            }

        }
    } catch(e) { console.log(e); }
};

let uidToRemove = "";
window.showRemoveConfirm = (uid, friendName) => { menuClickSound(); uidToRemove = uid; document.getElementById('confirmFriendName').innerText = friendName; document.getElementById('customConfirmModal').style.display = 'flex'; };
document.getElementById('confirmYesBtn').onclick = async () => {
    menuClickSound(); const btn = document.getElementById('confirmYesBtn'); btn.innerText = "⏳..."; btn.disabled = true;
    try {
        await deleteDoc(doc(db, "users", myUID, "friends", uidToRemove)); await deleteDoc(doc(db, "users", uidToRemove, "friends", myUID));
        document.getElementById('customConfirmModal').style.display = 'none'; document.getElementById('searchedProfileModal').style.display = 'none'; btn.innerText = "YES"; btn.disabled = false;
        if (isCardOpenedFromFriendList) { document.getElementById('friendsModal').style.display = 'flex'; loadMyFriends(); }
    } catch(e) { console.log("Remove Error:", e); btn.innerText = "❌ ERROR"; setTimeout(() => { btn.innerText = "YES"; btn.disabled = false; }, 2000); }
};
document.querySelector('#searchedProfileModal button:last-child').onclick = () => {
    menuClickSound(); document.getElementById('searchedProfileModal').style.display = 'none'; if (isCardOpenedFromFriendList) { document.getElementById('friendsModal').style.display = 'flex'; isCardOpenedFromFriendList = false; }
};

window.handleRequest = async (docId, action, friendUID, friendName) => {
    menuClickSound(); document.getElementById('contentRequests').innerHTML = "<p style='color:#00ffff; margin-top:110px;'>Updating... ⏳</p>";
    try {
        await updateDoc(doc(db, "friend_requests", docId), { status: action });
        if (action === 'accepted') { await setDoc(doc(db, "users", myUID, "friends", friendUID), { uid: friendUID, addedAt: serverTimestamp() }); await setDoc(doc(db, "users", friendUID, "friends", myUID), { uid: myUID, addedAt: serverTimestamp() }); }
        loadFriendRequests(); 
    } catch(e) { console.log("Action Error:", e); loadFriendRequests(); }
};

document.getElementById('friendsListBtn').onclick = () => { menuClickSound(); document.getElementById('friendsModal').style.display = 'flex'; document.getElementById('tabMyFriends').click(); };

document.getElementById('tabMyFriends').onclick = () => { menuClickSound(); document.getElementById('tabMyFriends').style.cssText = "flex: 1; padding: 8px; font-size: 14px; margin: 0; background: #ff00ff !important; color: #fff !important; border: none !important;"; document.getElementById('tabRequests').style.cssText = "flex: 1; padding: 8px; font-size: 14px; margin: 0; background: #333 !important; color: #aaa !important; border: 1px solid #555 !important;"; document.getElementById('contentMyFriends').style.display = 'block'; document.getElementById('contentRequests').style.display = 'none'; };
document.getElementById('tabRequests').onclick = () => { menuClickSound(); document.getElementById('tabRequests').style.cssText = "flex: 1; padding: 8px; font-size: 14px; margin: 0; background: #ff00ff !important; color: #fff !important; border: none !important;"; document.getElementById('tabMyFriends').style.cssText = "flex: 1; padding: 8px; font-size: 14px; margin: 0; background: #333 !important; color: #aaa !important; border: 1px solid #555 !important;"; document.getElementById('contentRequests').style.display = 'block'; document.getElementById('contentMyFriends').style.display = 'none'; };
 
 // ⭐=========================================⭐
// ⭐  GLOBAL LEADERBOARD & COUNTRY SYSTEM    ⭐
// ⭐=========================================⭐

let myCountry = localStorage.getItem('my_country') || "EARTH";

// 1. IP API se Country Name Nikalna (Bina API key ke free magic)
async function fetchAndSaveCountry() {
    let savedCountry = localStorage.getItem('my_country');
    
    if (savedCountry && savedCountry !== "EARTH") {
        myCountry = savedCountry;
        
        // 👇 FIX: myUID check karne ke bajaye safely auth.currentUser check karo
        if (auth && auth.currentUser) {
            updateDoc(doc(db, "users", auth.currentUser.uid), { country: myCountry }).catch(e => {});
        }
        return; 
    }
    
    try {
        const res = await fetch('https://get.geojs.io/v1/ip/country.json');
        const data = await res.json();
        myCountry = data.name.toUpperCase();
        localStorage.setItem('my_country', myCountry);
        
        if (auth && auth.currentUser) {
            updateDoc(doc(db, "users", auth.currentUser.uid), { country: myCountry }).catch(e => {});
        }
    } catch (e) {
        console.log("Country fetch error", e);
    }
}
fetchAndSaveCountry();

// 🚀 INSTANT LEADERBOARD OPEN LOGIC (0 Delay)
document.getElementById('leaderboardBtn').onclick = () => {
    menuClickSound();
    document.getElementById('leaderboardModal').style.display = 'flex';
    
    // Seedha RAM Cache se utha ke chipka diya! No waiting!
    document.getElementById('leaderboardList').innerHTML = window.cachedLeaderboardHTML || "<p style='color:#00ffff; margin-top:50px;'>Loading... ⏳</p>";
    
    const myRankDiv = document.getElementById('myLeaderboardRank');
    myRankDiv.style.display = "flex";
    myRankDiv.style.alignItems = "center";
    myRankDiv.style.justifyContent = "space-between";
    myRankDiv.innerHTML = window.cachedMyRankHTML || "";
};

// 3. Glitch-Free Click Interaction (Smart Routing)
window.handleLeaderboardClick = function(clickedUID) {
    menuClickSound();
    if (clickedUID === myUID) {
        // Apna hi naam touch kiya -> Leaderboard pichhe khula rahega, Profile upar aayegi
        document.getElementById('profileBtn').click(); 
    } else {
        // Dusre ka touch kiya -> Parda uthao (View Profile Card)
        window.viewPlayerCard(clickedUID, false);
    }
};
export function getMyCountry() {
  return myCountry;
}
