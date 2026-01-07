document.addEventListener('DOMContentLoaded', async () => {
    const form = document.getElementById('settingsForm');
    const geminiApiKeyInput = document.getElementById('geminiApiKey');
    const statusElement = document.getElementById('status');
    
    // 保存されたAPIキーを読み込む
    const { geminiApiKey } = await chrome.storage.sync.get('geminiApiKey');
    if (geminiApiKey) {
        geminiApiKeyInput.value = geminiApiKey;
    }
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const apiKey = geminiApiKeyInput.value.trim();
        
        if (!apiKey) {
            showStatus('APIキーを入力してください', 'error');
            return;
        }
        
        if (!apiKey.startsWith('AIza')) {
            showStatus('有効なGemini APIキーを入力してください（AIzaで始まる必要があります）', 'error');
            return;
        }
        
        try {
            await chrome.storage.sync.set({ geminiApiKey: apiKey });
            showStatus('✅ 設定が正常に保存されました！', 'success');
        } catch (error) {
            showStatus(`❌ エラー: ${error.message}`, 'error');
        }
    });
    
    function showStatus(message, type) {
        statusElement.textContent = message;
        statusElement.className = `status ${type}`;
        statusElement.style.display = 'block';
        
        if (type === 'success') {
            setTimeout(() => {
                statusElement.style.display = 'none';
            }, 3000);
        }
    }
});
