import { useState, useCallback } from "react";
import { ethers } from "ethers";
import { useWeb3 } from "../context/Web3Context";
import { toast } from "react-toastify";

/**
 * Cybersecurity Hook
 * - ECDSA signature generation
 * - Role-based access management
 * - Certificate issuance & verification
 * - Input sanitization
 * - Audit logging
 */
export function useCybersecurity() {
  const { signer, certContract, accessContract, account } = useWeb3();
  const [loading, setLoading] = useState(false);
  const [auditLog, setAuditLog] = useState([]);

  // ── Log every sensitive action locally ────────────────────────────────────
  const logAction = useCallback((action, details) => {
    const entry = {
      id:        Date.now(),
      action,
      details,
      actor:     account,
      timestamp: new Date().toISOString(),
    };
    setAuditLog(prev => [entry, ...prev.slice(0, 99)]);
    return entry;
  }, [account]);

  // ── Generate ECDSA signature for certificate issuance ─────────────────────
  const signCertificateRequest = useCallback(async (productId, certType) => {
    if (!signer) throw new Error("Wallet not connected");
    const msgHash = ethers.solidityPackedKeccak256(
      ["uint256", "string", "address"],
      [productId, certType, account]
    );
    const signature = await signer.signMessage(ethers.getBytes(msgHash));
    logAction("CERTIFICATE_SIGNED", { productId, certType });
    return signature;
  }, [signer, account, logAction]);

  // ── Issue certificate with ECDSA signature ────────────────────────────────
  const issueCertificate = useCallback(async (productId, certType, ipfsDocHash, validDays = 365) => {
    if (!certContract) throw new Error("Contract not connected");
    setLoading(true);
    try {
      const signature = await signCertificateRequest(productId, certType);
      const tx = await certContract.issueCertificate(
        productId, certType, ipfsDocHash, validDays, signature
      );
      toast.info("Issuing certificate on blockchain...");
      const receipt = await tx.wait();
      toast.success("Certificate issued with ECDSA signature!");
      logAction("CERTIFICATE_ISSUED", { productId, certType, tx: receipt.hash });
      return receipt;
    } catch (err) {
      toast.error("Certificate failed: " + (err.reason || err.message));
      logAction("CERTIFICATE_FAILED", { productId, error: err.message });
      throw err;
    } finally {
      setLoading(false);
    }
  }, [certContract, signCertificateRequest, logAction]);

  // ── Verify a certificate ──────────────────────────────────────────────────
  const verifyCertificate = useCallback(async (certId) => {
    if (!certContract) throw new Error("Contract not connected");
    const [valid, expired, revoked, certType] = await certContract.verifyCertificate(certId);
    logAction("CERTIFICATE_VERIFIED", { certId, valid, expired, revoked });
    return { valid, expired, revoked, certType };
  }, [certContract, logAction]);

  // ── Role management ───────────────────────────────────────────────────────
  const assignRole = useCallback(async (address, roleName) => {
    if (!accessContract) throw new Error("Contract not connected");
    setLoading(true);
    const roleHash = ethers.keccak256(ethers.toUtf8Bytes(roleName));
    try {
      const tx = await accessContract.assignRole(address, roleHash);
      await tx.wait();
      toast.success(`Role "${roleName}" assigned to ${address.slice(0,8)}...`);
      logAction("ROLE_ASSIGNED", { address, roleName });
    } catch (err) {
      toast.error("Role assignment failed: " + (err.reason || err.message));
      throw err;
    } finally {
      setLoading(false);
    }
  }, [accessContract, logAction]);

  const checkRoles = useCallback(async (address) => {
    if (!accessContract) return null;
    const roles = await accessContract.hasAnyRole(address);
    return {
      isAdmin:       roles[0],
      isProducer:    roles[1],
      isTransporter: roles[2],
      isAuditor:     roles[3],
      isRegulator:   roles[4],
    };
  }, [accessContract]);

  // ── Input sanitization (XSS prevention) ──────────────────────────────────
  const sanitizeInput = useCallback((input) => {
    return String(input)
      .replace(/[<>'"]/g, "")
      .replace(/javascript:/gi, "")
      .replace(/on\w+=/gi, "")
      .trim()
      .slice(0, 256);
  }, []);

  // ── Validate Ethereum address ─────────────────────────────────────────────
  const validateAddress = useCallback((address) => {
    return ethers.isAddress(address);
  }, []);

  return {
    signCertificateRequest,
    issueCertificate,
    verifyCertificate,
    assignRole,
    checkRoles,
    sanitizeInput,
    validateAddress,
    auditLog,
    logAction,
    loading,
  };
}
