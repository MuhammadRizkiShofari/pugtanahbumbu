import { ProofFile } from '../types';
import { apiUploadProofFile, apiDeleteProofFile, triggerFileDownload } from './api';

/**
 * Mengunggah berkas bukti dukung ke folder uploads/proofs/ di server melalui API PHP.
 */
export async function uploadProofFile(file: File, proofFieldId: string, _uploadedBy?: string): Promise<ProofFile> {
  return apiUploadProofFile(file, proofFieldId);
}

/**
 * Menghapus berkas bukti dukung dari server dan database.
 */
export async function deleteFileFromDrive(fileId: string, fileUrl?: string): Promise<void> {
  await apiDeleteProofFile(fileId, fileUrl);
}

/**
 * Mengunduh atau membuka berkas bukti dukung yang tersimpan di server.
 */
export function downloadProofFile(file: ProofFile): void {
  const url = file.fileUrl || file.dataUrl;
  if (url) {
    triggerFileDownload(url, file.name);
  } else {
    alert(`Berkas "${file.name}" belum memiliki tautan unduhan di server.`);
  }
}
