import React, { useState, useEffect } from "react";
import { getWalletBalance, addMoney } from "../api/walletApi";
import { useToast } from "../context/ToastContext";
import { FiCreditCard, FiDollarSign, FiArrowLeft } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import "./css/walletPage.css";

export default function WalletPage() {
    const [balance, setBalance] = useState(0);
    const [loading, setLoading] = useState(true);
    const [addingAmount, setAddingAmount] = useState(false);
    const toast = useToast();
    const navigate = useNavigate();

    useEffect(() => {
        loadBalance();
    }, []);

    const loadBalance = async () => {
        try {
            const data = await getWalletBalance();
            setBalance(data.balance);
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to load wallet balance");
        } finally {
            setLoading(false);
        }
    };

    const handleAddMoney = async (amount) => {
        if (!window.confirm(`Are you sure you want to add ₹${amount} to your wallet?`)) return; // Simple confirmation

        try {
            setAddingAmount(true);
            const updatedWallet = await addMoney(amount);
            setBalance(updatedWallet.balance);
            toast.success(`Successfully added ₹${amount}`);
        } catch (error) {
            console.error("Add money failed", error);
            toast.error(error.response?.data?.message || "Failed to add money");
        } finally {
            setAddingAmount(false);
        }
    };

    return (
        <div className="wallet-page-container">
            <div className="wallet-header">
                <button className="back-btn" onClick={() => navigate(-1)}>
                    <FiArrowLeft /> Back
                </button>
                <h2>My Wallet</h2>
            </div>

            <div className="balance-card animate-fade-in">
                <div className="balance-label">Current Balance</div>
                <div className="balance-amount">
                    <span className="currency-symbol">₹</span>
                    {loading ? "..." : balance.toFixed(2)}
                </div>
                <div className="wallet-id">
                    <FiCreditCard className="card-icon" />
                    <span>RideSharing Secure Wallet</span>
                </div>
            </div>

            <div className="actions-section animate-slide-up">
                <h3>Add Money</h3>
                <div className="amount-grid">
                    {[10, 20, 50, 100].map((amt) => (
                        <button
                            key={amt}
                            className="amount-btn"
                            onClick={() => handleAddMoney(amt)}
                            disabled={addingAmount}
                        >
                            <span className="plus">+</span> ₹{amt}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
