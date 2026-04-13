// OrderTable.js — AJAX-powered order table with filtering and DOM manipulation

(function ($) {
  'use strict';

  const API_BASE = window.APP_CONFIG?.apiUrl || 'http://localhost:8080/api/v1';
  let currentPage = 0;
  let currentFilters = {};

  // ===== INITIALIZE TABLE =====
  function initOrderTable() {
    loadOrders();
    bindFilterEvents();
    bindPaginationEvents();
    bindStatusUpdateEvents();
  }

  // ===== AJAX DATA LOADING =====
  function loadOrders(filters = {}, page = 0) {
    const params = new URLSearchParams({ page, size: 20, ...filters });

    showTableLoading(true);

    $.ajax({
      url: `${API_BASE}/orders?${params}`,
      method: 'GET',
      headers: { Authorization: `Bearer ${sessionStorage.getItem('auth_token')}` },
      success: function (response) {
        renderOrderRows(response.content);
        updatePagination(response.totalPages, page);
        updateResultCount(response.totalElements);
      },
      error: function (xhr) {
        showTableError(xhr.responseJSON?.message || 'Failed to load orders');
      },
      complete: function () {
        showTableLoading(false);
      },
    });
  }

  // ===== DOM MANIPULATION — Render rows =====
  function renderOrderRows(orders) {
    const tbody = $('#orderTableBody');
    tbody.empty();

    if (!orders || orders.length === 0) {
      tbody.append(`
        <tr>
          <td colspan="7" class="text-center text-muted py-4">
            No orders found matching your filters.
          </td>
        </tr>
      `);
      return;
    }

    orders.forEach(function (order) {
      const statusBadge = getStatusBadge(order.status);
      const row = `
        <tr data-order-id="${order.id}">
          <td><a href="/orders/${order.id}" class="order-link">#${order.orderNumber}</a></td>
          <td>${escapeHtml(order.customerName)}</td>
          <td>${formatDate(order.createdAt)}</td>
          <td>${formatCurrency(order.totalAmount)}</td>
          <td>${order.itemCount} items</td>
          <td>${statusBadge}</td>
          <td>
            <div class="btn-group btn-group-sm">
              <button class="btn btn-outline-primary view-order" data-id="${order.id}">View</button>
              <button class="btn btn-outline-secondary update-status" data-id="${order.id}" data-status="${order.status}">Update</button>
            </div>
          </td>
        </tr>
      `;
      tbody.append(row);
    });
  }

  function getStatusBadge(status) {
    const badgeMap = {
      DRAFT:     '<span class="badge badge-secondary">Draft</span>',
      CONFIRMED: '<span class="badge badge-primary">Confirmed</span>',
      SHIPPED:   '<span class="badge badge-info">Shipped</span>',
      DELIVERED: '<span class="badge badge-success">Delivered</span>',
      CANCELLED: '<span class="badge badge-danger">Cancelled</span>',
    };
    return badgeMap[status] || `<span class="badge badge-light">${status}</span>`;
  }

  // ===== CLIENT-SIDE VALIDATION =====
  function validateOrderForm(formData) {
    const errors = [];

    if (!formData.customerId) errors.push('Customer is required');
    if (!formData.items || formData.items.length === 0) errors.push('At least one item is required');

    formData.items?.forEach((item, i) => {
      if (!item.productId) errors.push(`Item ${i + 1}: Product is required`);
      if (!item.quantity || item.quantity < 1) errors.push(`Item ${i + 1}: Quantity must be at least 1`);
    });

    return errors;
  }

  // ===== FILTER EVENTS =====
  function bindFilterEvents() {
    $('#statusFilter, #dateRangeFilter').on('change', function () {
      currentFilters.status = $('#statusFilter').val();
      currentFilters.dateRange = $('#dateRangeFilter').val();
      currentPage = 0;
      loadOrders(currentFilters, currentPage);
    });

    // Real-time search with debounce
    let searchTimer;
    $('#orderSearch').on('input', function () {
      clearTimeout(searchTimer);
      const query = $(this).val().trim();
      searchTimer = setTimeout(function () {
        currentFilters.search = query;
        currentPage = 0;
        loadOrders(currentFilters, currentPage);
      }, 400);
    });

    $('#clearFilters').on('click', function () {
      currentFilters = {};
      currentPage = 0;
      $('#statusFilter').val('');
      $('#dateRangeFilter').val('');
      $('#orderSearch').val('');
      loadOrders();
    });
  }

  function bindPaginationEvents() {
    $(document).on('click', '.page-link', function (e) {
      e.preventDefault();
      const page = parseInt($(this).data('page'));
      if (!isNaN(page)) {
        currentPage = page;
        loadOrders(currentFilters, currentPage);
        $('html, body').animate({ scrollTop: $('#orderTable').offset().top - 20 }, 300);
      }
    });
  }

  function bindStatusUpdateEvents() {
    $(document).on('click', '.update-status', function () {
      const orderId = $(this).data('id');
      const currentStatus = $(this).data('status');
      openStatusModal(orderId, currentStatus);
    });
  }

  // ===== UTILITY FUNCTIONS =====
  function showTableLoading(loading) {
    $('#tableSpinner').toggle(loading);
    $('#orderTableBody').css('opacity', loading ? 0.5 : 1);
  }

  function showTableError(message) {
    $('#tableError').text(message).show();
    setTimeout(() => $('#tableError').hide(), 5000);
  }

  function updateResultCount(total) {
    $('#resultCount').text(`${total.toLocaleString()} orders found`);
  }

  function updatePagination(totalPages, currentPage) {
    const pagination = $('#pagination');
    pagination.empty();
    for (let i = 0; i < totalPages; i++) {
      const active = i === currentPage ? 'active' : '';
      pagination.append(`
        <li class="page-item ${active}">
          <a class="page-link" href="#" data-page="${i}">${i + 1}</a>
        </li>
      `);
    }
  }

  function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric'
    });
  }

  function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  }

  function openStatusModal(orderId, currentStatus) {
    $('#statusModal').modal('show');
    $('#statusOrderId').val(orderId);
    $('#statusSelect').val(currentStatus);
  }

  // Initialize on DOM ready
  $(document).ready(initOrderTable);

})(jQuery);
