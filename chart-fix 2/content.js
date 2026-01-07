// このファイルは、background.jsから直接関数が実行されるため、
// 基本的な初期化のみを行います。
console.log('AIテキスト図解メーカー - Content Script Loaded');

// content.jsで実行される関数
function showDiagramInContent(imageData) {
  const { mimeType, data } = imageData;
  
  const imageUrl = `data:${mimeType};base64,${data}`;
  
  const modal = document.createElement('div');
  modal.id = 'ai-diagram-modal';
  modal.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.8);
    z-index: 10000;
    display: flex;
    justify-content: center;
    align-items: center;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  `;

  const modalContent = document.createElement('div');
  modalContent.style.cssText = `
    background: white;
    border-radius: 12px;
    padding: 30px;
    max-width: 90%;
    max-height: 90%;
    overflow: auto;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
    animation: slideIn 0.3s ease-out;
  `;

  const closeHandler = (e) => {
    if (e.key === 'Escape') {
      modal.remove();
      document.removeEventListener('keydown', closeHandler);
    }
  };

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.remove();
      document.removeEventListener('keydown', closeHandler);
    }
  });

  const img = document.createElement('img');
  img.src = imageUrl;
  img.style.cssText = 'max-width: 100%; height: auto; border-radius: 8px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);';

  const downloadBtn = document.createElement('button');
  downloadBtn.textContent = '📥 ダウンロード';
  downloadBtn.style.cssText = `
    background: #667eea;
    color: white;
    border: none;
    padding: 10px 20px;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 600;
  `;
  downloadBtn.addEventListener('click', () => {
    // data URLから直接ダウンロード
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = 'diagram.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  });

  const closeBtn = document.createElement('button');
  closeBtn.textContent = '閉じる';
  closeBtn.style.cssText = `
    background: #ccc;
    color: #333;
    border: none;
    padding: 10px 20px;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 600;
  `;
  closeBtn.addEventListener('click', () => {
    modal.remove();
    document.removeEventListener('keydown', closeHandler);
  });

  const buttonContainer = document.createElement('div');
  buttonContainer.style.cssText = 'margin-top: 20px; display: flex; gap: 10px; justify-content: center;';
  buttonContainer.appendChild(downloadBtn);
  buttonContainer.appendChild(closeBtn);

  modalContent.innerHTML = '<h2 style="margin: 0 0 20px 0; color: #333;">生成された図解</h2><div style="text-align: center;"></div>';
  modalContent.querySelector('div').appendChild(img);
  modalContent.appendChild(buttonContainer);

  modal.appendChild(modalContent);
  document.body.appendChild(modal);
  document.addEventListener('keydown', closeHandler);
}

function showErrorInContent(message) {
  const modal = document.createElement('div');
  modal.id = 'ai-diagram-modal';
  modal.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.8);
    z-index: 10000;
    display: flex;
    justify-content: center;
    align-items: center;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  `;

  const modalContent = document.createElement('div');
  modalContent.style.cssText = `
    background: white;
    border-radius: 12px;
    padding: 30px;
    max-width: 500px;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
  `;

  const closeHandler = (e) => {
    if (e.key === 'Escape') {
      modal.remove();
      document.removeEventListener('keydown', closeHandler);
    }
  };

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.remove();
      document.removeEventListener('keydown', closeHandler);
    }
  });

  modalContent.innerHTML = `
    <h3 style="margin: 0 0 20px 0; color: #d32f2f;">❌ エラー</h3>
    <p style="color: #666; line-height: 1.6; margin: 0 0 20px 0; word-break: break-word;">${message}</p>
    <button onclick="document.getElementById('ai-diagram-modal').remove()" style="
      background: #d32f2f;
      color: white;
      border: none;
      padding: 10px 20px;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 600;
      width: 100%;
    ">閉じる</button>
  `;

  modal.appendChild(modalContent);
  document.body.appendChild(modal);
  document.addEventListener('keydown', closeHandler);
}
