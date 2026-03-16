import { useState, useCallback } from "react";
import { useWeb3 } from "../context/Web3Context";
import { toast } from "react-toastify";

export function useTraceability() {
  const { traceContract, account } = useWeb3();
  const [loading, setLoading] = useState(false);

  const addProduct = useCallback(async (name, category, origin, batchNumber, ipfsHash = "") => {
    if (!traceContract) throw new Error("Contract not connected");
    setLoading(true);
    try {
      const tx = await traceContract.addProduct(name, category, origin, batchNumber, ipfsHash);
      toast.info("Transaction sent, waiting for confirmation...");
      const receipt = await tx.wait();
      toast.success(`Product "${name}" registered on blockchain!`);
      return receipt;
    } catch (err) {
      toast.error("Transaction failed: " + (err.reason || err.message));
      throw err;
    } finally {
      setLoading(false);
    }
  }, [traceContract]);

  const updateStatus = useCallback(async (productId, status, note) => {
    if (!traceContract) throw new Error("Contract not connected");
    setLoading(true);
    try {
      const tx = await traceContract.updateStatus(productId, status, note);
      toast.info("Updating status on blockchain...");
      const receipt = await tx.wait();
      toast.success("Status updated successfully!");
      return receipt;
    } catch (err) {
      toast.error("Update failed: " + (err.reason || err.message));
      throw err;
    } finally {
      setLoading(false);
    }
  }, [traceContract]);

  const getProduct = useCallback(async (productId) => {
    if (!traceContract) throw new Error("Contract not connected");
    const product = await traceContract.getProduct(productId);
    return {
      id:          Number(product.id),
      name:        product.name,
      category:    product.category,
      origin:      product.origin,
      batchNumber: product.batchNumber,
      ipfsHash:    product.ipfsHash,
      owner:       product.owner,
      status:      Number(product.status),
      createdAt:   new Date(Number(product.createdAt) * 1000),
      updatedAt:   new Date(Number(product.updatedAt) * 1000),
    };
  }, [traceContract]);

  const getHistory = useCallback(async (productId) => {
    if (!traceContract) throw new Error("Contract not connected");
    const entries = await traceContract.getHistory(productId);
    return entries.map(e => ({
      status:    Number(e.status),
      actor:     e.actor,
      note:      e.note,
      timestamp: new Date(Number(e.timestamp) * 1000),
      txHash:    e.txHash,
    }));
  }, [traceContract]);

  const getTotalProducts = useCallback(async () => {
    if (!traceContract) return 0;
    return Number(await traceContract.totalProducts());
  }, [traceContract]);

  const getOwnerProducts = useCallback(async (ownerAddress) => {
    if (!traceContract) return [];
    const ids = await traceContract.getOwnerProducts(ownerAddress || account);
    return ids.map(Number);
  }, [traceContract, account]);

  return { addProduct, updateStatus, getProduct, getHistory, getTotalProducts, getOwnerProducts, loading };
}
