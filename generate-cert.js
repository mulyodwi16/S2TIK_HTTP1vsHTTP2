const { generateKeyPairSync } = require('crypto');
const { publicEncrypt, privateDecrypt } = require('crypto');
const forge = require('node-forge');
const fs = require('fs');

// Create certificate using forge
const pki = forge.pki;
const keys = pki.rsa.generateKeyPair(2048);

const cert = pki.createCertificate();
cert.publicKey = keys.publicKey;
cert.serialNumber = '01';
cert.validity.notBefore = new Date();
cert.validity.notAfter = new Date();
cert.validity.notAfter.setFullYear(cert.validity.notAfter.getFullYear() + 1);

const attrs = [{
    name: 'commonName',
    value: 'localhost'
}, {
    name: 'organizationName',
    value: 'localhost'
}];

cert.setSubject(attrs);
cert.setIssuer(attrs);
cert.setExtensions([{
    name: 'basicConstraints',
    cA: true
}, {
    name: 'keyUsage',
    keyCertSign: true,
    digitalSignature: true,
    nonRepudiation: true,
    keyEncipherment: true,
    dataEncipherment: true
}, {
    name: 'extKeyUsage',
    serverAuth: true,
    clientAuth: true,
    codeSigning: true,
    emailProtection: true,
    timeStamping: true
}, {
    name: 'subjectAltName',
    altNames: [{
        type: 2,
        value: 'localhost'
    }, {
        type: 2,
        value: '*.localhost'
    }]
}]);

cert.sign(keys.privateKey, forge.md.sha256.create());

const certPem = pki.certificateToPem(cert);
const keyPem = pki.privateKeyToPem(keys.privateKey);

fs.writeFileSync('localhost.pem', certPem);
fs.writeFileSync('localhost-key.pem', keyPem);

console.log('✓ Certificates generated successfully');
console.log('  - localhost.pem');
console.log('  - localhost-key.pem');
