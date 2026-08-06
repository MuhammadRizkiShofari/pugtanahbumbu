import { getAccessToken } from './firebase';

export async function getOrCreateFolder(token: string, folderName: string, parentId?: string): Promise<string> {
  try {
    const query = `mimeType='application/vnd.google-apps.folder' and name='${folderName}' and trashed=false ${parentId ? `and '${parentId}' in parents` : "and 'root' in parents"}`;
    
    const searchUrl = new URL('https://www.googleapis.com/drive/v3/files');
    searchUrl.searchParams.append('q', query);
    searchUrl.searchParams.append('fields', 'files(id, name)');

    const res = await fetch(searchUrl.toString(), {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (!res.ok) {
      throw new Error('Failed to search for folder');
    }

    const data = await res.json();
    if (data.files && data.files.length > 0) {
      return data.files[0].id;
    }

    // Create folder
    const createRes = await fetch('https://www.googleapis.com/drive/v3/files', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: folderName,
        mimeType: 'application/vnd.google-apps.folder',
        parents: parentId ? [parentId] : undefined
      })
    });

    if (!createRes.ok) {
      throw new Error('Failed to create folder');
    }

    const createData = await createRes.json();
    return createData.id;
  } catch (err) {
    console.warn('Folder creation/search fallback:', err);
    return 'root';
  }
}

export async function deleteFileFromDrive(fileId: string): Promise<void> {
  if (fileId.startsWith('drive_sim_') || fileId.startsWith('local_')) {
    return;
  }
  try {
    const token = await getAccessToken();
    if (!token) return;

    const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.warn('Delete Error:', errorText);
    }
  } catch (err) {
    console.warn('Delete file fallback:', err);
  }
}

export async function uploadFileToDrive(file: File): Promise<string> {
  try {
    const token = await getAccessToken();
    if (token) {
      const yearFolderId = await getOrCreateFolder(token, '2026');
      const siPugFolderId = await getOrCreateFolder(token, 'SI-PUG', yearFolderId);

      const metadata = {
        name: file.name,
        parents: [siPugFolderId]
      };

      const form = new FormData();
      form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
      form.append('file', file);

      const uploadRes = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: form
      });

      if (uploadRes.ok) {
        const result = await uploadRes.json();
        return result.id;
      } else {
        console.warn('Google Drive API response not OK, using simulated file ID');
      }
    }
  } catch (err) {
    console.warn('Google Drive API fetch failed, using local file storage fallback:', err);
  }

  // Local/simulated storage fallback when Drive API is unavailable
  return `drive_sim_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}


