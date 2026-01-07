chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'ai-diagram-parent',
    title: 'AIテキスト図解メーカー',
    contexts: ['selection']
  });

  chrome.contextMenus.create({
    id: 'ai-diagram-flowchart',
    parentId: 'ai-diagram-parent',
    title: 'フローチャート',
    contexts: ['selection']
  });

  chrome.contextMenus.create({
    id: 'ai-diagram-mindmap',
    parentId: 'ai-diagram-parent',
    title: 'マインドマップ',
    contexts: ['selection']
  });

  chrome.contextMenus.create({
    id: 'ai-diagram-sequence',
    parentId: 'ai-diagram-parent',
    title: 'シーケンス図',
    contexts: ['selection']
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId.startsWith('ai-diagram-')) {
    const diagramType = getDiagramType(info.menuItemId);
    
    const [tab_] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab_.id },
      function: getSelectedText
    });
    
    const selectedText = results[0].result;
    
    if (!selectedText) {
      await chrome.scripting.executeScript({
        target: { tabId: tab_.id },
        function: showErrorInContent,
        args: ['テキストが選択されていません']
      });
      return;
    }

    try {
      // ステップ1: Gemini APIでMermaidコードを生成
      const mermaidCode = await generateMermaidCode(selectedText, diagramType);
      console.log('Generated Mermaid Code:', mermaidCode);
      
      // ステップ2: Nano Banana ProでMermaidコードを画像化
      const imageData = await generateImageWithNanoBanana(mermaidCode);
      
      // ステップ3: 生成された画像をWebページに表示
      await chrome.scripting.executeScript({
        target: { tabId: tab_.id },
        function: showDiagramInContent,
        args: [imageData]
      });
    } catch (error) {
      console.error('図解生成エラー:', error);
      await chrome.scripting.executeScript({
        target: { tabId: tab_.id },
        function: showErrorInContent,
        args: [error.message]
      });
    }
  }
});

function getSelectedText() {
  return window.getSelection().toString();
}

function getDiagramType(menuItemId) {
  const typeMap = {
    'ai-diagram-flowchart': 'フローチャート',
    'ai-diagram-mindmap': 'マインドマップ',
    'ai-diagram-sequence': 'シーケンス図'
  };
  return typeMap[menuItemId] || 'フローチャート';
}

// Inline function: showDiagramInContent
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

// Inline function: showErrorInContent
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

// ステップ1: Gemini APIでMermaidコードを生成
async function generateMermaidCode(text, diagramType) {
  const { geminiApiKey } = await chrome.storage.sync.get('geminiApiKey');
  
  if (!geminiApiKey) {
    throw new Error('Gemini APIキーが設定されていません。オプションページで設定してください。');
  }

  const prompt = `以下のテキストをMermaid.jsの ${diagramType} 形式で要約・構造化してください。ノードは日本語で、簡潔に表現してください。Mermaidコードのみを返してください。\`\`\`で囲まないでください。\n\nテキスト：${text}`;

  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [{
        parts: [{
          text: prompt
        }]
      }]
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const errorMessage = errorData.error?.message || `HTTP ${response.status}`;
    throw new Error(`Gemini API エラー: ${errorMessage}`);
  }

  const data = await response.json();
  
  if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
    throw new Error('Gemini APIからの応答が不正です');
  }

  const parts = data.candidates[0].content.parts || [];
  let mermaidCode = '';
  
  for (const part of parts) {
    if (part.text) {
      mermaidCode = part.text;
      // ```で囲まれている場合は削除
      mermaidCode = mermaidCode.replace(/^```mermaid\n?/, '').replace(/\n?```$/, '');
      break;
    }
  }

  if (!mermaidCode) {
    throw new Error('Gemini APIからMermaidコードが返されませんでした');
  }

  return mermaidCode;
}

// ステップ2: Nano Banana Pro（Gemini 3 Pro Image）でMermaidコードを画像化
async function generateImageWithNanoBanana(mermaidCode) {
  const { geminiApiKey } = await chrome.storage.sync.get('geminiApiKey');
  
  if (!geminiApiKey) {
    throw new Error('Gemini APIキーが設定されていません。オプションページで設定してください。');
  }

  const prompt = `以下のMermaidコードを、プロフェッショナルな図解画像に変換してください。見やすく、高品質な図解を生成してください。\n\n${mermaidCode}`;

  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3-pro-image-preview:generateContent?key=${geminiApiKey}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [{
        parts: [{
          text: prompt
        }]
      }]
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const errorMessage = errorData.error?.message || `HTTP ${response.status}`;
    throw new Error(`Nano Banana Pro API エラー: ${errorMessage}`);
  }

  const data = await response.json();
  
  if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
    throw new Error('Nano Banana Pro APIからの応答が不正です');
  }

  const parts = data.candidates[0].content.parts || [];
  
  for (const part of parts) {
    if (part.inlineData) {
      const mimeType = part.inlineData.mimeType || 'image/jpeg';
      const imageData = part.inlineData.data;
      
      return {
        mimeType: mimeType,
        data: imageData
      };
    }
  }

  throw new Error('Nano Banana Pro APIから画像データが返されませんでした');
}
