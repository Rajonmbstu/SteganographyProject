function encodeMessage() {
    const fileInput = document.getElementById('encodeImage');
    const messageInput = document.getElementById('secretMessage');
    const message = messageInput.value;

    if (!fileInput.files[0]) {
        alert('Please select an image to encode.');
        return;
    }

    if (!message) {
        alert('Please enter a secret message.');
        return;
    }

    const reader = new FileReader();
    const img = new Image();

    reader.onload = function (e) {
        img.src = e.target.result;
    };

    img.onload = function () {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        const binaryMessage = textToBinary(message) + '11111110';
        const requiredBits = binaryMessage.length;
        const availableBits = (data.length / 4) * 3;

        if (requiredBits > availableBits) {
            alert('Message is too long for this image. Use a larger image or a shorter message.');
            return;
        }

        let bitIndex = 0;
        for (let i = 0; i < data.length && bitIndex < requiredBits; i += 4) {
            for (let channel = 0; channel < 3 && bitIndex < requiredBits; channel += 1) {
                data[i + channel] = (data[i + channel] & 0xFE) | Number(binaryMessage[bitIndex]);
                bitIndex += 1;
            }
        }

        ctx.putImageData(imageData, 0, 0);

        const downloadLink = document.createElement('a');
        downloadLink.href = canvas.toDataURL('image/png');
        downloadLink.download = 'encoded-image.png';
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);

        alert('Message hidden successfully. The encoded image has been downloaded.');
    };

    reader.readAsDataURL(fileInput.files[0]);
}

function textToBinary(text) {
    return text
        .split('')
        .map((char) => char.charCodeAt(0).toString(2).padStart(8, '0'))
        .join('');
}

function binaryToText(binary) {
    const bytes = binary.match(/.{1,8}/g) || [];
    return bytes
        .map((byte) => String.fromCharCode(parseInt(byte, 2)))
        .join('')
        .replace(/\u0000/g, '');
}

function decodeMessage() {
    const fileInput = document.getElementById('decodeImage');

    if (!fileInput.files[0]) {
        alert('Please select an encoded image');
        return;
    }

    const img = new Image();
    const reader = new FileReader();

    reader.onload = function (e) {
        img.src = e.target.result;
    };

    img.onload = function () {
        const canvas = document.getElementById('canvas');
        const ctx = canvas.getContext('2d');

        canvas.width = img.width;
        canvas.height = img.height;

        ctx.drawImage(img, 0, 0);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        let binary = '';

        for (let i = 0; i < data.length; i += 4) {
            for (let channel = 0; channel < 3; channel += 1) {
                binary += (data[i + channel] & 1).toString();
                if (binary.endsWith('11111110')) {
                    const messageBinary = binary.slice(0, -8);
                    const message = binaryToText(messageBinary);
                    document.getElementById('output').innerText = message;
                    return;
                }
            }
        }

        document.getElementById('output').innerText = 'No hidden message found.';
    };

    reader.readAsDataURL(fileInput.files[0]);
}
