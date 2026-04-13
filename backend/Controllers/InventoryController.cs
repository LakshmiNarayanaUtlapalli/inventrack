using System;
using System.Collections.Generic;
using System.Web.Mvc;
using InvenTrack.Services;
using InvenTrack.Models;

namespace InvenTrack.Controllers
{
    [Authorize]
    public class InventoryController : Controller
    {
        private readonly InventoryService _inventoryService;

        public InventoryController()
        {
            _inventoryService = new InventoryService();
        }

        [HttpGet]
        public ActionResult Index()
        {
            var summary = _inventoryService.GetSummary();
            return View(summary);
        }

        [HttpGet]
        public JsonResult GetProducts(string search = "", string category = "", int page = 1, int pageSize = 20)
        {
            var result = _inventoryService.GetProducts(search, category, page, pageSize);
            return Json(result, JsonRequestBehavior.AllowGet);
        }

        [HttpGet]
        public JsonResult GetLowStockAlerts()
        {
            var alerts = _inventoryService.GetLowStockProducts();
            return Json(alerts, JsonRequestBehavior.AllowGet);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public JsonResult UpdateStock(int productId, int quantity, string reason)
        {
            try
            {
                if (quantity < 0)
                    return Json(new { success = false, message = "Quantity cannot be negative." });

                _inventoryService.UpdateStock(productId, quantity, reason, User.Identity.Name);
                return Json(new { success = true, message = "Stock updated successfully." });
            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = ex.Message });
            }
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public JsonResult AddProduct(Product product)
        {
            if (!ModelState.IsValid)
                return Json(new { success = false, message = "Invalid product data." });

            var created = _inventoryService.AddProduct(product);
            return Json(new { success = true, product = created });
        }

        [HttpGet]
        public ActionResult ExportCsv(string category = "")
        {
            var data = _inventoryService.GetAllForExport(category);
            var csv = _inventoryService.GenerateCsv(data);
            return File(System.Text.Encoding.UTF8.GetBytes(csv),
                       "text/csv",
                       $"inventory_{DateTime.Now:yyyyMMdd}.csv");
        }
    }
}
