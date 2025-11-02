const https = require('https');

const txHash = '0x12cbe312fce4ec4f6429948bf1a37e61fa2278855b9f3fa75276da9e1f7ec294';
const rpcUrl = 'https://sepolia-rollup.arbitrum.io/rpc';

async function getContractAddress() {
  // Primero intentar obtener el receipt
  const receiptPayload = JSON.stringify({
    jsonrpc: '2.0',
    method: 'eth_getTransactionReceipt',
    params: [txHash],
    id: 1
  });

  const contractAddress = await makeRpcCall(receiptPayload);
  
  if (contractAddress && contractAddress.contractAddress) {
    console.log('✅ Dirección del contrato:', contractAddress.contractAddress);
    console.log('\n📝 Actualiza contracts-arbitrum.js con:');
    console.log(`community: '${contractAddress.contractAddress}',`);
    return contractAddress.contractAddress;
  } else {
    console.log('⚠️ No se pudo obtener la dirección desde el receipt.');
    console.log('📋 Por favor, visita el explorador para obtener la dirección:');
    console.log(`https://sepolia.arbiscan.io/tx/${txHash}`);
    console.log('\n💡 La dirección del contrato aparecerá en la sección "Contract Creation" del explorador.');
  }
}

function makeRpcCall(payload) {
  return new Promise((resolve, reject) => {
    const options = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': payload.length
      }
    };

    const req = https.request(rpcUrl, options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const response = JSON.parse(data);
          resolve(response.result);
        } catch (e) {
          reject(e);
        }
      });
    });

    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

getContractAddress().catch(console.error);
