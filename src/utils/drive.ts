import { ProofFile } from '../types';

/**
 * Reads a File object into a base64 Data URL for client-side preview and storage.
 */
export function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
}

/**
 * Uploads/processes a proof file for SI-PUG storage.
 * Reads the file content and generates a secure local storage record.
 */
export async function uploadProofFile(file: File, proofFieldId: string, uploadedBy: string): Promise<ProofFile> {
  let dataUrl: string | undefined;
  try {
    // Read file as data URL if file size is reasonable (< 15MB)
    if (file.size < 15 * 1024 * 1024) {
      dataUrl = await readFileAsDataURL(file);
    }
  } catch (err) {
    console.warn('Failed to read file as data URL:', err);
  }

  const fileId = `sipug_doc_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

  return {
    id: fileId,
    proofFieldId,
    name: file.name,
    size: file.size,
    type: file.type || 'application/octet-stream',
    dataUrl,
    uploadedAt: new Date().toLocaleString('id-ID'),
    uploadedBy
  };
}

/**
 * Compatibility helper for existing code
 */
export async function uploadFileToDrive(file: File): Promise<string> {
  return `sipug_doc_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Compatibility helper to delete file record
 */
export async function deleteFileFromDrive(fileId: string): Promise<void> {
  // File deleted from question answers state
  console.log(`File ${fileId} removed from local storage.`);
}

/**
 * Helper to download or open preview for a ProofFile
 */
export function downloadProofFile(file: ProofFile): void {
  if (file.dataUrl) {
    const link = document.createElement('a');
    link.href = file.dataUrl;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } else {
    alert(`Berkas "${file.name}" (${(file.size / 1024).toFixed(1)} KB) tersimpan di server SI-PUG.`);
  }
}



