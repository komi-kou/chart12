document.addEventListener('DOMContentLoaded', async () => {
    await checkApiKeyStatus();
    
    document.getElementById('openOptions').addEventListener('click', () => {
        chrome.runtime.openOptionsPage();
        window.close();
    });
    
    document.getElementById('checkStatus').addEventListener('click', checkApiKeyStatus);
});

async function checkApiKeyStatus() {
    const statusElement = document.getElementById('status');
    statusElement.style.display = 'block';
    statusElement.className = 'status';
    statusElement.textContent = 'ステータスを確認中...';
    
    try {
        const { claudeApiKey, geminiApiKey } = await chrome.storage.sync.get(['claudeApiKey', 'geminiApiKey']);
        
        if (!claudeApiKey || !geminiApiKey) {
            statusElement.className = 'status error';
            statusElement.textContent = '⚠️ APIキーが未設定です';
            return;
        }
        
        statusElement.className = 'status success';
        statusElement.textContent = '✅ 準備完了！';
        
    } catch (error) {
        statusElement.className = 'status error';
        statusElement.textContent = '❌ エラーです';
    }
    
    setTimeout(() => {
        statusElement.style.display = 'none';
    }, 3000);
}
