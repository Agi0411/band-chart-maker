(function (global) {
  const BandChart = (global.BandChart = global.BandChart || {});
  const CLIENT_ID_KEY = 'band-chart-maker:gdrive-client-id';

  class GoogleDriveBackup {
    constructor() {
      this.accessToken = null;
      this.userEmail = null;
      this.tokenClient = null;
      this.gisLoaded = false;
    }

    getSavedClientId() {
      try {
        return localStorage.getItem(CLIENT_ID_KEY) || '';
      } catch (_e) {
        return '';
      }
    }

    saveClientId(id) {
      try {
        localStorage.setItem(CLIENT_ID_KEY, String(id || '').trim());
      } catch (_e) {
        // ignore
      }
    }

    isConnected() {
      return Boolean(this.accessToken);
    }

    async ensureGISLoaded() {
      if (this.gisLoaded || (global.google && global.google.accounts && global.google.accounts.oauth2)) {
        this.gisLoaded = true;
        return;
      }
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        script.onload = () => {
          this.gisLoaded = true;
          resolve();
        };
        script.onerror = () => reject(new Error('無法載入 Google 登入服務（請確認網路連線）'));
        document.head.appendChild(script);
      });
    }

    async connect(clientId) {
      const cleanId = String(clientId || this.getSavedClientId()).trim();
      if (!cleanId) {
        throw new Error('請先輸入 Google OAuth Client ID');
      }
      this.saveClientId(cleanId);
      await this.ensureGISLoaded();

      const token = await new Promise((resolve, reject) => {
        try {
          this.tokenClient = global.google.accounts.oauth2.initTokenClient({
            client_id: cleanId,
            scope: 'https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/userinfo.email',
            callback: (resp) => {
              if (resp.error) {
                reject(new Error(resp.error_description || resp.error));
              } else {
                resolve(resp.access_token);
              }
            },
          });
          this.tokenClient.requestAccessToken({ prompt: 'consent' });
        } catch (err) {
          reject(err);
        }
      });

      this.accessToken = token;
      try {
        const infoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${this.accessToken}` },
        });
        if (infoRes.ok) {
          const info = await infoRes.json();
          this.userEmail = info.email || '已連結 Google 帳號';
        }
      } catch (_e) {
        this.userEmail = '已連結 Google 帳號';
      }
      return this.userEmail;
    }

    disconnect() {
      if (this.accessToken && global.google?.accounts?.oauth2?.revoke) {
        try {
          global.google.accounts.oauth2.revoke(this.accessToken);
        } catch (_e) {
          // ignore
        }
      }
      this.accessToken = null;
      this.userEmail = null;
    }

    async ensureBackupFolder() {
      const q = encodeURIComponent(
        "name='BandChart Backups' and mimeType='application/vnd.google-apps.folder' and trashed=false"
      );
      const res = await fetch(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name)`, {
        headers: { Authorization: `Bearer ${this.accessToken}` },
      });
      if (!res.ok) {
        if (res.status === 401) {
          this.accessToken = null;
          throw new Error('Google 授權已過期，請重新連結帳號');
        }
        throw new Error(`查詢雲端資料夾失敗 (${res.status})`);
      }
      const data = await res.json();
      if (data.files && data.files.length > 0) {
        return data.files[0].id;
      }

      const createRes = await fetch('https://www.googleapis.com/drive/v3/files', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: 'BandChart Backups',
          mimeType: 'application/vnd.google-apps.folder',
        }),
      });
      if (!createRes.ok) {
        throw new Error(`建立雲端資料夾失敗 (${createRes.status})`);
      }
      const folder = await createRes.json();
      return folder.id;
    }

    async uploadFile(blob, filename, mimeType) {
      if (!this.accessToken) {
        throw new Error('請先連結 Google 帳號');
      }
      const folderId = await this.ensureBackupFolder();
      const metadata = {
        name: filename,
        parents: [folderId],
      };

      const form = new FormData();
      form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
      form.append('file', new Blob([blob], { type: mimeType || blob.type || 'application/octet-stream' }));

      const res = await fetch(
        'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink',
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${this.accessToken}` },
          body: form,
        }
      );
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`上傳至 Google 雲端硬碟失敗 (${res.status}): ${text.slice(0, 120)}`);
      }
      return await res.json();
    }
  }

  BandChart.Cloud = {
    GoogleDriveBackup,
  };
})(window);
