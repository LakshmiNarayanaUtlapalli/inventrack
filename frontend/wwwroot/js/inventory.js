/**
 * InvenTrack - Inventory Management JavaScript
 * AJAX-powered dynamic data loading, client-side validation, DOM manipulation
 */

(function ($) {
    'use strict';

    const API = {
        products:   '/Inventory/GetProducts',
        lowStock:   '/Inventory/GetLowStockAlerts',
        updateStock:'/Inventory/UpdateStock',
        addProduct: '/Inventory/AddProduct',
        orders:     '/Order/GetOrders',
        createOrder:'/Order/Create'
    };

    // ---- INVENTORY TABLE ----
    const InventoryTable = {
        currentPage: 1,
        pageSize: 20,

        init: function () {
            this.load();
            this.bindEvents();
            this.loadLowStockAlerts();
        },

        load: function (page) {
            this.currentPage = page || 1;
            const search   = $('#searchInput').val();
            const category = $('#categoryFilter').val();

            $('#tableLoader').show();
            $('#inventoryTableBody').empty();

            $.ajax({
                url: API.products,
                method: 'GET',
                data: { search, category, page: this.currentPage, pageSize: this.pageSize },
                success: (data) => {
                    this.render(data.products);
                    this.renderPagination(data.totalPages);
                    $('#totalCount').text(data.total);
                    $('#tableLoader').hide();
                },
                error: () => {
                    $('#tableLoader').hide();
                    Toast.show('Failed to load inventory data.', 'danger');
                }
            });
        },

        render: function (products) {
            const $tbody = $('#inventoryTableBody');
            $tbody.empty();

            if (!products || products.length === 0) {
                $tbody.append('<tr><td colspan="7" class="text-center text-muted py-4">No products found.</td></tr>');
                return;
            }

            products.forEach(function (p) {
                const stockClass = p.quantity <= p.reorderPoint ? 'text-danger fw-bold' : 'text-success';
                const statusBadge = p.quantity === 0
                    ? '<span class="badge bg-danger">Out of Stock</span>'
                    : p.quantity <= p.reorderPoint
                        ? '<span class="badge bg-warning text-dark">Low Stock</span>'
                        : '<span class="badge bg-success">In Stock</span>';

                $tbody.append(`
                    <tr data-id="${p.id}">
                        <td><strong>${p.sku}</strong></td>
                        <td>${p.name}</td>
                        <td>${p.category}</td>
                        <td class="${stockClass}">${p.quantity}</td>
                        <td>$${p.unitPrice.toFixed(2)}</td>
                        <td>${statusBadge}</td>
                        <td>
                            <button class="btn btn-sm btn-outline-primary btn-update-stock" data-id="${p.id}" data-name="${p.name}">
                                Update Stock
                            </button>
                        </td>
                    </tr>
                `);
            });
        },

        renderPagination: function (totalPages) {
            const $pag = $('#pagination');
            $pag.empty();

            for (let i = 1; i <= totalPages; i++) {
                const active = i === this.currentPage ? 'active' : '';
                $pag.append(`
                    <li class="page-item ${active}">
                        <a class="page-link" href="#" data-page="${i}">${i}</a>
                    </li>
                `);
            }
        },

        loadLowStockAlerts: function () {
            $.get(API.lowStock, function (alerts) {
                if (alerts.length > 0) {
                    const names = alerts.slice(0, 3).map(a => a.name).join(', ');
                    Toast.show(`Low stock alert: ${names}${alerts.length > 3 ? ` and ${alerts.length - 3} more` : ''}`, 'warning', 8000);
                    $('#lowStockBadge').text(alerts.length).show();
                }
            });
        },

        bindEvents: function () {
            let searchTimer;
            $('#searchInput').on('input', function () {
                clearTimeout(searchTimer);
                searchTimer = setTimeout(() => InventoryTable.load(1), 400);
            });

            $('#categoryFilter').on('change', function () {
                InventoryTable.load(1);
            });

            $(document).on('click', '.page-link', function (e) {
                e.preventDefault();
                InventoryTable.load($(this).data('page'));
            });

            $(document).on('click', '.btn-update-stock', function () {
                const id   = $(this).data('id');
                const name = $(this).data('name');
                StockModal.open(id, name);
            });
        }
    };

    // ---- STOCK UPDATE MODAL ----
    const StockModal = {
        open: function (productId, productName) {
            $('#stockProductId').val(productId);
            $('#stockProductName').text(productName);
            $('#stockQuantity').val('');
            $('#stockReason').val('');
            $('#stockError').hide();
            $('#stockModal').modal('show');
        },

        submit: function () {
            const productId = $('#stockProductId').val();
            const quantity  = parseInt($('#stockQuantity').val());
            const reason    = $('#stockReason').val().trim();

            if (isNaN(quantity) || quantity < 0) {
                $('#stockError').text('Please enter a valid quantity.').show();
                return;
            }

            if (!reason) {
                $('#stockError').text('Please provide a reason for the adjustment.').show();
                return;
            }

            $.ajax({
                url: API.updateStock,
                method: 'POST',
                data: {
                    productId,
                    quantity,
                    reason,
                    __RequestVerificationToken: $('input[name="__RequestVerificationToken"]').val()
                },
                success: function (res) {
                    if (res.success) {
                        $('#stockModal').modal('hide');
                        Toast.show('Stock updated successfully.', 'success');
                        InventoryTable.load(InventoryTable.currentPage);
                    } else {
                        $('#stockError').text(res.message).show();
                    }
                },
                error: function () {
                    $('#stockError').text('An error occurred. Please try again.').show();
                }
            });
        }
    };

    // ---- TOAST NOTIFICATIONS ----
    const Toast = {
        show: function (message, type, duration) {
            const id = 'toast-' + Date.now();
            const icons = { success: '✅', danger: '❌', warning: '⚠️', info: 'ℹ️' };
            const $toast = $(`
                <div id="${id}" class="toast align-items-center text-white bg-${type} border-0 show" role="alert">
                    <div class="d-flex">
                        <div class="toast-body">${icons[type] || ''} ${message}</div>
                        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
                    </div>
                </div>
            `);

            $('#toastContainer').append($toast);
            setTimeout(() => $toast.remove(), duration || 4000);
        }
    };

    // ---- FORM VALIDATION ----
    const FormValidator = {
        validate: function (formId) {
            let valid = true;
            $(`#${formId} [required]`).each(function () {
                if (!$(this).val().trim()) {
                    $(this).addClass('is-invalid');
                    valid = false;
                } else {
                    $(this).removeClass('is-invalid').addClass('is-valid');
                }
            });
            return valid;
        }
    };

    // ---- INIT ----
    $(document).ready(function () {
        if ($('#inventoryTableBody').length) InventoryTable.init();

        $('#submitStockUpdate').on('click', function () {
            StockModal.submit();
        });
    });

    // Expose for external use
    window.InvenTrack = { Toast, FormValidator, InventoryTable };

})(jQuery);
