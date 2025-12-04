import { useEffect, useRef, useState } from "react";
import { useAccount } from "wagmi";
import { usePoints } from "./usePoints";

/**
 * Hook to handle invite link logic
 * Checks URL for ?InviteAddress=... parameter and shows confirmation dialog before setting inviter if:
 * 1. User is connected
 * 2. User hasn't set an inviter yet
 */
export const useInviteLink = () => {
  const { address, isConnected } = useAccount();
  const { inviter, setInviter, isPending, isConfirmed, refetchAll } = usePoints();
  const hasProcessed = useRef(false);
  const inviteAddressRef = useRef<string | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [pendingInviterAddress, setPendingInviterAddress] = useState<string | null>(null);

  // Extract invite address from URL on mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const inviteAddress = urlParams.get("InviteAddress");
    inviteAddressRef.current = inviteAddress;
  }, []);

  useEffect(() => {
    // Only process once per page load
    if (hasProcessed.current) return;

    // Check if there's an invite address in URL
    if (!inviteAddressRef.current) {
      hasProcessed.current = true;
      return;
    }

    // Check if user is connected
    if (!isConnected || !address) {
      return;
    }

    const inviteAddress = inviteAddressRef.current;

    // Validate address format
    if (!inviteAddress.startsWith("0x") || inviteAddress.length !== 42) {
      console.warn("Invalid invite address format:", inviteAddress);
      hasProcessed.current = true;
      return;
    }

    // Don't allow setting self as inviter
    if (inviteAddress.toLowerCase() === address.toLowerCase()) {
      console.warn("Cannot set self as inviter");
      hasProcessed.current = true;
      return;
    }

    // Check if user already has an inviter
    // Wait for inviter data to be loaded
    if (inviter === undefined) {
      // Still loading, wait for next render
      return;
    }

    // If inviter is already set (not zero address or undefined), don't set again
    if (inviter && inviter !== "0x0000000000000000000000000000000000000000") {
      hasProcessed.current = true;
      return;
    }

    // Show confirmation dialog before setting inviter
    hasProcessed.current = true;
    setPendingInviterAddress(inviteAddress);
    setShowConfirmDialog(true);
  }, [isConnected, address, inviter]);

  // Handle confirmation
  const handleConfirm = () => {
    if (!pendingInviterAddress) return;
    
    setShowConfirmDialog(false);
    setInviter(pendingInviterAddress as `0x${string}`).catch((error) => {
      console.error("Failed to set inviter:", error);
      // Reset flag on error so it can be retried
      hasProcessed.current = false;
      setPendingInviterAddress(null);
    });
  };

  // Handle cancellation
  const handleCancel = () => {
    setShowConfirmDialog(false);
    setPendingInviterAddress(null);
    // Don't reset hasProcessed so we don't show the dialog again
  };

  // Clean up URL and refetch when transaction is confirmed
  useEffect(() => {
    if (isConfirmed && hasProcessed.current) {
      // Clean up URL parameter after successful set
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.has("InviteAddress")) {
        urlParams.delete("InviteAddress");
        const newUrl = window.location.pathname + (urlParams.toString() ? `?${urlParams.toString()}` : "");
        window.history.replaceState({}, "", newUrl);
      }
      // Refetch points data to update inviter
      refetchAll();
    }
  }, [isConfirmed, refetchAll]);

  return {
    isProcessing: isPending,
    isProcessed: hasProcessed.current,
    showConfirmDialog,
    pendingInviterAddress,
    handleConfirm,
    handleCancel,
  };
};
