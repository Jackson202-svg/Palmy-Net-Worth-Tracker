import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, collection, addDoc, onSnapshot, query, orderBy } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT.appspot.com",
    messagingSenderId: "YOUR_ID",
    appId: "YOUR_APP_ID"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const colRef = collection(db, 'finances');

// UI Elements
const display = document.getElementById('net-worth-display');
const list = document.getElementById('entry-list');
const btn = document.getElementById('add-btn');

// 1. Add Data to Firebase
btn.addEventListener('click', async () => {
    const name = document.getElementById('item-name').value;
    const amount = parseFloat(document.getElementById('item-amount').value);
    const type = document.getElementById('item-type').value;

    if (name && amount) {
        await addDoc(colRef, {
            name,
            amount,
            type,
            createdAt: new Date()
        });
        document.getElementById('item-name').value = '';
        document.getElementById('item-amount').value = '';
    }
});

// 2. Real-time Listener (The "Real" part)
onSnapshot(query(colRef, orderBy('createdAt', 'desc')), (snapshot) => {
    let total = 0;
    list.innerHTML = ''; // Clear list

    snapshot.docs.forEach(doc => {
        const item = doc.data();
        const isAsset = item.type === 'asset';
        
        // Calculate Total
        total += isAsset ? item.amount : -item.amount;

        // Update UI List
        const li = document.createElement('li');
        li.className = isAsset ? 'asset-item' : 'liability-item';
        li.innerHTML = `<span>${item.name}</span> <span>${isAsset ? '+' : '-'}$${item.amount.toLocaleString()}</span>`;
        list.appendChild(li);
    });

    display.innerText = `$${total.toLocaleString()}`;
    // Change color based on positive/negative
    display.style.color = total >= 0 ? "#2ecc71" : "#e74c3c";
});
