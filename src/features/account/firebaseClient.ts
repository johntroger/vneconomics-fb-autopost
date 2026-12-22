import { getApps, initializeApp, type FirebaseOptions } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';

// Chỉ được nạp qua import() trong accountService.ts. Liệt kê rõ từng hàm để bộ đóng gói bỏ phần không dùng.
export {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';

export function openAuth(config: FirebaseOptions): Auth {
  return getAuth(getApps()[0] ?? initializeApp(config));
}
