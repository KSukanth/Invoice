/* *** *** *** *** *** *** *** *** *** *** *** *** *** *** *** ***
/////////////////   Invoice Generator Functions   /////////////////
*** *** *** *** *** *** *** *** *** *** *** *** *** *** *** *** */

(function ($) {
  'use strict';

  // Initialize the application
  $(document).ready(function() {
    initializeInvoiceGenerator();
    setDefaultValues();
    loadInvoiceHistory();
  });

  function initializeInvoiceGenerator() {
    // Show form initially
    $('#tm_invoice_form').show();
    $('.tm_container').hide();

    // Event listeners
    $('#generate_invoice').on('click', generateInvoice);
    $('#reset_form').on('click', resetForm);
    $('#add_item').on('click', addInvoiceItem);
    $('#tm_edit_btn').on('click', showForm);
    $('#tm_history_btn').on('click', showHistory);
    $('#tm_back_to_form').on('click', showForm);
    $('#tm_back_to_invoice').on('click', showInvoice);
    
    // Dynamic calculation
    $(document).on('input', '.item_price, .item_qty, #tax_rate', calculateTotals);
    $(document).on('click', '.tm_remove_item', removeInvoiceItem);
    
    // Show/hide UPI ID field based on payment method
    $(document).on('change', '#payment_method', toggleUpiField);
    
    // History view functionality
    $(document).on('click', '.tm_view_invoice', viewStoredInvoice);
    $(document).on('click', '.tm_delete_invoice', deleteStoredInvoice);
  }
  
  function toggleUpiField() {
    const paymentMethod = $('#payment_method').val();
    const upiGroup = $('#upi_id').closest('.tm_form_group');
    
    if (paymentMethod === 'UPI') {
      upiGroup.show();
    } else {
      upiGroup.hide();
      $('#upi_id').val('');
    }
  }

  function setDefaultValues() {
    // Set current date
    const today = new Date().toISOString().split('T')[0];
    $('#invoice_date').val(today);
    
    // Set default serial number
    const serialNumber = 'WB' + Date.now().toString().slice(-6);
    $('#serial_number').val(serialNumber);
    
    // Set default tax rate
    $('#tax_rate').val(5);
    
    // Set default payment method to UPI
    $('#payment_method').val('UPI');
    
    // Set default company information
    $('#company_address').val('Chennai, Guindy');
    $('#company_phone').val('+91 9944665020');
    $('#company_email').val('webbrillianceofficial@gmail.com');
    $('#company_website').val('webbrilliance.netlify.app');
    
    // Add default item
    addInvoiceItem();
  }

  function addInvoiceItem() {
    const itemHtml = `
      <div class="tm_item_row">
        <input type="text" class="tm_form_input item_description" placeholder="Description">
        <input type="number" class="tm_form_input item_price" placeholder="Price" step="0.01" min="0">
        <input type="number" class="tm_form_input item_qty" placeholder="Qty" min="1" value="1">
        <button type="button" class="tm_remove_item">Remove</button>
      </div>
    `;
    $('#invoice_items').append(itemHtml);
  }

  function removeInvoiceItem() {
    if ($('.tm_item_row').length > 1) {
      $(this).closest('.tm_item_row').remove();
      calculateTotals();
    } else {
      alert('At least one item is required.');
    }
  }

  function calculateTotals() {
    let subtotal = 0;
    
    $('.tm_item_row').each(function() {
      const price = parseFloat($(this).find('.item_price').val()) || 0;
      const qty = parseInt($(this).find('.item_qty').val()) || 0;
      subtotal += price * qty;
    });
    
    const taxRate = parseFloat($('#tax_rate').val()) || 0;
    const taxAmount = (subtotal * taxRate) / 100;
    const grandTotal = subtotal + taxAmount;
    
    // Update display (if invoice is visible)
   $('#display_subtotal').text('₹' + subtotal.toFixed(2));
    $('#display_tax_rate').text('(' + taxRate + '%)');
   $('#display_tax_amount').text('+₹' + taxAmount.toFixed(2));
   $('#display_total_amount, #display_grand_total').text('₹' + grandTotal.toFixed(2));
  }

  function generateInvoice() {
    // Validate required fields
    if (!validateForm()) {
      return;
    }

    // Update invoice display
    updateInvoiceDisplay();
    
    // Hide form and show invoice
    $('#tm_invoice_form').hide();
    $('.tm_container').show();
    $('#tm_history_section').hide();
    
    // Save invoice to history
    saveInvoiceToHistory();
    
    // Scroll to top
    window.scrollTo(0, 0);
  }

  function validateForm() {
    const requiredFields = [
      '#invoice_date',
      '#serial_number',
      '#company_address',
      '#client_name',
      '#client_address'
    ];
    
    for (let field of requiredFields) {
      if (!$(field).val().trim()) {
        alert('Please fill in all required fields.');
        $(field).focus();
        return false;
      }
    }
    
    // Check if at least one item has description and price
    let hasValidItem = false;
    $('.tm_item_row').each(function() {
      const description = $(this).find('.item_description').val().trim();
      const price = parseFloat($(this).find('.item_price').val()) || 0;
      if (description && price > 0) {
        hasValidItem = true;
        return false; // break loop
      }
    });
    
    if (!hasValidItem) {
      alert('Please add at least one valid item with description and price.');
      return false;
    }
    
    return true;
  }

  function updateInvoiceDisplay() {
    // Format and display date
    const invoiceDate = new Date($('#invoice_date').val());
    const formattedDate = invoiceDate.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    
    $('#display_date').text('Date: ' + formattedDate);
    $('#display_invoice_date').text('Date: ' + invoiceDate.toLocaleDateString('en-GB'));
    $('#display_serial').text('Serial No: ' + $('#serial_number').val());
    
    // Company information
    $('#display_company_address').html($('#company_address').val().replace(/\n/g, '<br>'));
    $('#display_company_phone').text($('#company_phone').val() || '+01 983 345 213');
    $('#display_company_email').text($('#company_email').val() || 'company@example.com');
    $('#display_company_website').text($('#company_website').val() || 'www.company.com');
    
    // Client information
    $('#display_client_name').text($('#client_name').val());
    $('#display_client_address').html($('#client_address').val().replace(/\n/g, '<br>'));
    $('#display_client_email').text($('#client_email').val() || 'client@example.com');
    $('#display_client_phone').text($('#client_phone').val() || '+01 983 345 213');
    $('#display_payment_method').text($('#payment_method').val());
    
   // Handle UPI display
   const paymentMethod = $('#payment_method').val();
   const upiId = $('#upi_id').val();
   
   if (paymentMethod === 'UPI' && upiId) {
     $('#display_upi_section').show();
     $('#display_upi_id').text(upiId);
   } else {
     $('#display_upi_section').hide();
   }
   
    // Generate invoice items table
    generateInvoiceTable();
    
    // Calculate and display totals
    calculateTotals();
  }

  function generateInvoiceTable() {
    let tableHtml = '';
    let itemNumber = 1;
    
    $('.tm_item_row').each(function() {
      const description = $(this).find('.item_description').val().trim();
      const price = parseFloat($(this).find('.item_price').val()) || 0;
      const qty = parseInt($(this).find('.item_qty').val()) || 0;
      const total = price * qty;
      
      if (description && price > 0) {
        const rowClass = itemNumber % 2 === 0 ? 'tm_accent_bg_10' : '';
        tableHtml += `
          <tr class="${rowClass}">
            <td class="tm_width_1 tm_accent_border_20">${itemNumber}.</td>
            <td class="tm_width_6 tm_accent_border_20">
              <b class="tm_primary_color tm_medium">${description}</b>
            </td>
           <td class="tm_width_2 tm_accent_border_20">₹${price.toFixed(2)}</td>
            <td class="tm_width_1 tm_accent_border_20">${qty}</td>
           <td class="tm_width_2 tm_accent_border_20 tm_text_right">₹${total.toFixed(2)}</td>
          </tr>
        `;
        itemNumber++;
      }
    });
    
    $('#invoice_table_body').html(tableHtml);
  }

  function saveInvoiceToHistory() {
    const invoiceData = {
      id: Date.now().toString(),
      serialNumber: $('#serial_number').val(),
      date: $('#invoice_date').val(),
      createdAt: new Date().toISOString(),
      clientName: $('#client_name').val(),
      grandTotal: calculateGrandTotal(),
      formData: getFormData()
    };
    
    let invoiceHistory = JSON.parse(localStorage.getItem('invoiceHistory') || '[]');
    invoiceHistory.unshift(invoiceData); // Add to beginning of array
    
    // Keep only last 50 invoices
    if (invoiceHistory.length > 50) {
      invoiceHistory = invoiceHistory.slice(0, 50);
    }
    
    localStorage.setItem('invoiceHistory', JSON.stringify(invoiceHistory));
    loadInvoiceHistory();
  }
  
  function getFormData() {
    const items = [];
    $('.tm_item_row').each(function() {
      const description = $(this).find('.item_description').val().trim();
      const price = parseFloat($(this).find('.item_price').val()) || 0;
      const qty = parseInt($(this).find('.item_qty').val()) || 0;
      if (description && price > 0) {
        items.push({ description, price, qty });
      }
    });
    
    return {
      invoiceDate: $('#invoice_date').val(),
      serialNumber: $('#serial_number').val(),
      companyAddress: $('#company_address').val(),
      companyPhone: $('#company_phone').val(),
      companyEmail: $('#company_email').val(),
      companyWebsite: $('#company_website').val(),
      clientName: $('#client_name').val(),
      clientAddress: $('#client_address').val(),
      clientEmail: $('#client_email').val(),
      clientPhone: $('#client_phone').val(),
      paymentMethod: $('#payment_method').val(),
      upiId: $('#upi_id').val(),
      taxRate: parseFloat($('#tax_rate').val()) || 0,
      items: items
    };
  }
  
  function calculateGrandTotal() {
    let subtotal = 0;
    $('.tm_item_row').each(function() {
      const price = parseFloat($(this).find('.item_price').val()) || 0;
      const qty = parseInt($(this).find('.item_qty').val()) || 0;
      subtotal += price * qty;
    });
    const taxRate = parseFloat($('#tax_rate').val()) || 0;
    const taxAmount = (subtotal * taxRate) / 100;
    return subtotal + taxAmount;
  }
  
  function loadInvoiceHistory() {
    const invoiceHistory = JSON.parse(localStorage.getItem('invoiceHistory') || '[]');
    let historyHtml = '';
    
    if (invoiceHistory.length === 0) {
      historyHtml = `
        <tr>
          <td colspan="6" class="tm_text_center tm_padd_20">
            <p class="tm_m0 tm_ternary_color">No invoices found. Generate your first invoice to see it here.</p>
          </td>
        </tr>
      `;
    } else {
      invoiceHistory.forEach((invoice, index) => {
        const createdDate = new Date(invoice.createdAt);
        const formattedDate = createdDate.toLocaleDateString('en-GB');
        const formattedTime = createdDate.toLocaleTimeString('en-GB', { 
          hour: '2-digit', 
          minute: '2-digit' 
        });
        const rowClass = index % 2 === 0 ? '' : 'tm_accent_bg_10';
        
        historyHtml += `
          <tr class="${rowClass}">
            <td class="tm_width_1 tm_accent_border_20">${index + 1}</td>
            <td class="tm_width_2 tm_accent_border_20">
              <b class="tm_primary_color">${invoice.serialNumber}</b>
            </td>
            <td class="tm_width_2 tm_accent_border_20">${invoice.clientName}</td>
            <td class="tm_width_2 tm_accent_border_20">₹${invoice.grandTotal.toFixed(2)}</td>
            <td class="tm_width_2 tm_accent_border_20">
              <div>${formattedDate}</div>
              <small class="tm_ternary_color">${formattedTime}</small>
            </td>
            <td class="tm_width_2 tm_accent_border_20">
              <button class="tm_btn_small tm_color1 tm_view_invoice" data-id="${invoice.id}">
                View
              </button>
              <button class="tm_btn_small tm_color3 tm_delete_invoice" data-id="${invoice.id}">
                Delete
              </button>
            </td>
          </tr>
        `;
      });
    }
    
    $('#history_table_body').html(historyHtml);
    $('#history_count').text(invoiceHistory.length);
  }
  
  function viewStoredInvoice() {
    const invoiceId = $(this).data('id');
    const invoiceHistory = JSON.parse(localStorage.getItem('invoiceHistory') || '[]');
    const invoice = invoiceHistory.find(inv => inv.id === invoiceId.toString());
    
    if (invoice) {
      // Load form data
      loadFormData(invoice.formData);
      
      // Update invoice display
      updateInvoiceDisplay();
      
      // Show invoice
      showInvoice();
    }
  }
  
  function loadFormData(formData) {
    $('#invoice_date').val(formData.invoiceDate);
    $('#serial_number').val(formData.serialNumber);
    $('#company_address').val(formData.companyAddress);
    $('#company_phone').val(formData.companyPhone);
    $('#company_email').val(formData.companyEmail);
    $('#company_website').val(formData.companyWebsite);
    $('#client_name').val(formData.clientName);
    $('#client_address').val(formData.clientAddress);
    $('#client_email').val(formData.clientEmail);
    $('#client_phone').val(formData.clientPhone);
    $('#payment_method').val(formData.paymentMethod);
    $('#upi_id').val(formData.upiId);
    $('#tax_rate').val(formData.taxRate);
    
    // Clear existing items
    $('#invoice_items').empty();
    
    // Load items
    formData.items.forEach(item => {
      const itemHtml = `
        <div class="tm_item_row">
          <input type="text" class="tm_form_input item_description" value="${item.description}">
          <input type="number" class="tm_form_input item_price" value="${item.price}" step="0.01" min="0">
          <input type="number" class="tm_form_input item_qty" value="${item.qty}" min="1">
          <button type="button" class="tm_remove_item">Remove</button>
        </div>
      `;
      $('#invoice_items').append(itemHtml);
    });
    
    toggleUpiField();
  }
  
  function deleteStoredInvoice() {
    const invoiceId = $(this).data('id');
    
    if (confirm('Are you sure you want to delete this invoice? This action cannot be undone.')) {
      let invoiceHistory = JSON.parse(localStorage.getItem('invoiceHistory') || '[]');
      invoiceHistory = invoiceHistory.filter(inv => inv.id !== invoiceId.toString());
      localStorage.setItem('invoiceHistory', JSON.stringify(invoiceHistory));
      loadInvoiceHistory();
    }
  }
  
  function showHistory() {
    $('#tm_invoice_form').hide();
    $('.tm_container').hide();
    $('#tm_history_section').show();
    loadInvoiceHistory();
    window.scrollTo(0, 0);
  }
  
  function showInvoice() {
    $('#tm_invoice_form').hide();
    $('.tm_container').show();
    $('#tm_history_section').hide();
    window.scrollTo(0, 0);
  }
  function showForm() {
    $('#tm_invoice_form').show();
    $('.tm_container').hide();
    $('#tm_history_section').hide();
    window.scrollTo(0, 0);
  }

  function resetForm() {
    if (confirm('Are you sure you want to reset the form? All data will be lost.')) {
      // Clear all form fields
      $('#tm_invoice_form')[0].reset();
      
      // Remove all items except the first one
      $('.tm_item_row').not(':first').remove();
      
      // Reset default values
      setDefaultValues();
     
     // Reset UPI field visibility
     toggleUpiField();
    }
  }

  /* *** *** *** *** *** *** *** *** *** *** *** *** *** *** *** ***
  /////////////////   Download Button Function   /////////////////
  *** *** *** *** *** *** *** *** *** *** *** *** *** *** *** *** */

  $('#tm_download_btn').on('click', function () {
    // Show loading state
    const downloadBtn = $(this);
    const originalText = downloadBtn.find('.tm_btn_text').text();
    downloadBtn.find('.tm_btn_text').text('Generating...');
    downloadBtn.prop('disabled', true);

    try {
      const downloadSection = document.getElementById('tm_download_section');
      
      // Configure html2canvas options
      const options = {
        allowTaint: true,
        useCORS: true,
        scale: 2,
        scrollX: 0,
        scrollY: 0,
        width: downloadSection.scrollWidth,
        height: downloadSection.scrollHeight
      };

      html2canvas(downloadSection, options).then(function (canvas) {
        try {
          // Get canvas dimensions
          const imgWidth = 210; // A4 width in mm
          const pageHeight = 295; // A4 height in mm
          const imgHeight = (canvas.height * imgWidth) / canvas.width;
          let heightLeft = imgHeight;
          
          // Convert canvas to image data
          const imgData = canvas.toDataURL('image/png', 1.0);
          
          // Create PDF
          const { jsPDF } = window.jspdf;
          const pdf = new jsPDF('p', 'mm', 'a4');

          let position = 0;
          
          // Add first page
          pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
          heightLeft -= pageHeight;
          
          // Add additional pages if needed
          while (heightLeft >= 0) {
            position = heightLeft - imgHeight;
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;
          }
          
          // Generate filename
          const serialNumber = $('#serial_number').val() || 'invoice';
          const currentDate = new Date().toISOString().split('T')[0];
          const filename = `${serialNumber}_${currentDate}.pdf`;
          
          // Save PDF
          pdf.save(filename);
          
          // Show success message
          alert('Invoice downloaded successfully!');
          
        } catch (pdfError) {
          console.error('PDF generation error:', pdfError);
          alert('Error generating PDF. Please try again.');
        }
      }).catch(function(canvasError) {
        console.error('Canvas generation error:', canvasError);
        alert('Error capturing invoice. Please try again.');
      }).finally(function() {
        // Reset button state
        downloadBtn.find('.tm_btn_text').text(originalText);
        downloadBtn.prop('disabled', false);
      });
      
    } catch (error) {
      console.error('Download error:', error);
      alert('Error downloading invoice. Please try again.');
      
      // Reset button state
      downloadBtn.find('.tm_btn_text').text(originalText);
      downloadBtn.prop('disabled', false);
    }
  });

})(jQuery);