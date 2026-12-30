import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "./firebase";

export interface UploadResult {
  downloadUrl: string | null;
  storagePath: string | null;
  uploadedToCloud: boolean;
}

/**
 * Uploads a client PDF to Firebase Cloud Storage (`documents/{uid}/{filename}`).
 * Falls back gracefully if Cloud Storage bucket is not provisioned yet.
 */
export async function uploadClientPdf(
  uid: string,
  file: File
): Promise<UploadResult> {
  const safeName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  const storagePath = `documents/${uid}/${safeName}`;
  try {
    const fileRef = ref(storage, storagePath);
    await uploadBytes(fileRef, file, { contentType: "application/pdf" });
    const downloadUrl = await getDownloadURL(fileRef);
    return { downloadUrl, storagePath, uploadedToCloud: true };
  } catch {
    return { downloadUrl: null, storagePath: null, uploadedToCloud: false };
  }
}

/**
 * Uploads a sealed PDF certificate to Firebase Cloud Storage (`sealed/{referenceCode}/...`).
 */
export async function uploadSealedPdf(
  referenceCode: string,
  pdfBytes: Uint8Array
): Promise<UploadResult> {
  const storagePath = `sealed/${referenceCode}/${referenceCode}_Sealed.pdf`;
  try {
    const fileRef = ref(storage, storagePath);
    await uploadBytes(fileRef, pdfBytes, { contentType: "application/pdf" });
    const downloadUrl = await getDownloadURL(fileRef);
    return { downloadUrl, storagePath, uploadedToCloud: true };
  } catch {
    return { downloadUrl: null, storagePath: null, uploadedToCloud: false };
  }
}

/**
 * Archives an A.M. No. 24-10-14-SC session A/V recording (.webm) to Cloud Storage.
 */
export async function uploadSessionRecording(
  sessionId: string,
  recordingBlob: Blob
): Promise<UploadResult> {
  const storagePath = `recordings/${sessionId}/session_${Date.now()}.webm`;
  try {
    const fileRef = ref(storage, storagePath);
    await uploadBytes(fileRef, recordingBlob, { contentType: "video/webm" });
    const downloadUrl = await getDownloadURL(fileRef);
    return { downloadUrl, storagePath, uploadedToCloud: true };
  } catch {
    return { downloadUrl: null, storagePath: null, uploadedToCloud: false };
  }
}
