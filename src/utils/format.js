// Date and Time formatters
export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  } catch {
    return dateString;
  }
};

export const formatTime = (dateString) => {
  if (!dateString) return '00:00';
  try {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  } catch {
    return dateString;
  }
};

export const formatDateTime = (dateString) => {
  return `${formatDate(dateString)} at ${formatTime(dateString)}`;
};

// Currency formatter
export const formatCurrency = (amount) => {
  if (amount === undefined || amount === null) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
};

// Flight duration calculator if only arrival & departure are available
export const calculateDuration = (depTime, arrTime) => {
  if (!depTime || !arrTime) return '2h 00m';
  const dep = new Date(depTime);
  const arr = new Date(arrTime);
  let diffMinutes = Math.floor((arr - dep) / (1000 * 60));
  if (diffMinutes < 0) diffMinutes += 24 * 60; // Next day
  const hours = Math.floor(diffMinutes / 60);
  const mins = diffMinutes % 60;
  return `${hours}h ${mins}m`;
};

