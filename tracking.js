
async function trackOrder() {
    console.log("Tracking initialized from standalone tracking.js (v1)");
    const input = document.getElementById('trackingInput');
    const result = document.getElementById('trackingResult');

    if (!input || !result) return;

    const rawId = input.value.trim();
    const id = rawId.replace(/\D/g, ''); // Strip non-digits

    if (!id) {
        result.innerHTML = '<span style="color:red;">Please enter a valid numeric Order ID.</span>';
        return;
    }

    result.innerHTML = '<span style="color:var(--text-light);">Searching...</span>';

    try {
        const response = await fetch(`http://localhost:8000/track-order/?id=${id}`);
        const data = await response.json();

        if (data.status === 'success') {
            let color = "#3b82f6"; // Default Blue
            if (data.order_status === 'Processing') color = "#eab308";
            else if (data.order_status === 'Shipped') color = "#8b5cf6";
            else if (data.order_status === 'Delivered') color = "#10b981";
            else if (data.order_status === 'Cancelled') color = "#ef4444";

            let detailsHtml = `<small style="color:var(--text-light);">Expected by: ${data.expected_date}</small>`;

            if (data.order_status === 'Cancelled') {
                detailsHtml = `<small style="color:#ef4444;">This order has been cancelled.</small>`;
            }

            result.innerHTML = `
                <strong>Status:</strong> 
                <span style="color:${color}; font-weight:bold;">${data.order_status}</span>
                <br>
                ${detailsHtml}
            `;
        } else {
            result.innerHTML = `<span style="color:red;">${data.message}</span>`;
        }
    } catch (e) {
        console.error(e);
        result.innerHTML = '<span style="color:red;">Error connecting to server. Ensure you are running on localhost:8000.</span>';
    }
}

// Attach to window to ensure global access
window.trackOrder = trackOrder;
