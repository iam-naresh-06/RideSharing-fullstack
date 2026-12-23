import SockJS from "sockjs-client";
import { Stomp } from "@stomp/stompjs";
import { WS_URL } from "../config";

class SocketService {
    constructor() {
        this.stompClient = null;
        this.connected = false;
    }

    connect(onConnected, onError) {
        if (this.stompClient && this.connected) {
            if (onConnected) onConnected();
            return;
        }

        this.stompClient = Stomp.over(() => new SockJS(WS_URL));

        // Disable debug logs for cleaner console
        this.stompClient.debug = () => { };

        // The backend verifies this JWT on CONNECT and authorizes per-ride destinations.
        const token = localStorage.getItem("token");
        const connectHeaders = token ? { Authorization: `Bearer ${token}` } : {};

        this.stompClient.connect(
            connectHeaders,
            () => {
                this.connected = true;
                console.log("✅ WebSocket Connected");
                if (onConnected) onConnected();
            },
            (err) => {
                console.error("❌ WebSocket Error", err);
                this.connected = false;
                if (onError) onError(err);
            }
        );
    }

    subscribe(topic, callback) {
        if (!this.stompClient || !this.connected) return null;
        return this.stompClient.subscribe(topic, (message) => {
            if (message.body) {
                callback(JSON.parse(message.body));
            }
        });
    }

    send(destination, body) {
        if (this.stompClient && this.connected) {
            this.stompClient.send(destination, {}, JSON.stringify(body));
        }
    }

    disconnect() {
        if (this.stompClient) {
            this.stompClient.disconnect();
        }
        this.connected = false;
    }
}

const socketService = new SocketService();
export default socketService;
