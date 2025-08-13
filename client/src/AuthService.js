import forge from 'node-forge';

// class that handles authentication, including password encryption
// and login functionality using the server's public key
class AuthService {
    // serverPublicKey will hold the public key fetched from the server
    constructor() {
        this.serverPublicKey = null;
    }

    // initialize fetches the server's public key if not already set
    async initialize() {
        if (!this.serverPublicKey) {
            try {
                const response = await fetch('/api/public-key');
                const data = await response.json();
                this.serverPublicKey = data.publicKey;
            } catch (error) {
                console.error('Failed to fetch server public key:', error);
                throw error;
            }
        }
    }

    // encryptPassword uses the server's public key to encrypt the password
    encryptPassword(password) {
        if (!this.serverPublicKey) {
            throw new Error('Server public key not available. Call initialize() first.');
        }

        const publicKey = forge.pki.publicKeyFromPem(this.serverPublicKey);
        const encrypted = publicKey.encrypt(password, 'RSA-OAEP', {
            md: forge.md.sha256.create()
        });

        return forge.util.encode64(encrypted);
    }

    // login sends the username and encrypted password to the server for authentication
    async login(username, password) {
        await this.initialize();

        // Encrypt password for regular users
        const encryptedPassword = this.encryptPassword(password);

        return fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ username, encryptedPassword })
        }).then(res => res.json());
    }
}

const authServiceInstance = new AuthService();
export default authServiceInstance;