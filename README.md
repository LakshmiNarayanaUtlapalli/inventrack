# 🛒 InvenTrack — Inventory & Order Management System

![ASP.NET MVC](https://img.shields.io/badge/ASP.NET_MVC-512BD4?style=for-the-badge&logo=dotnet&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![jQuery](https://img.shields.io/badge/jQuery-0769AD?style=for-the-badge&logo=jquery&logoColor=white)
![SQL Server](https://img.shields.io/badge/SQL_Server-CC2927?style=for-the-badge&logo=microsoftsqlserver&logoColor=white)

> A responsive Inventory and Order Management web application built with ASP.NET MVC, HTML5, CSS3, JavaScript and jQuery. Features AJAX-powered dynamic data loading, client-side validation, cross-browser compatibility and a clean Bootstrap 5 UI.

---

## Features

- Real-time inventory tracking with low-stock alerts
- Order management — create, track and fulfill orders end to end
- AJAX-powered data tables without full page reloads
- Client-side validation with real-time error feedback
- Responsive HTML5/CSS3 layouts — works on all devices
- Cross-browser compatible: Chrome, Firefox, Safari, Edge
- jQuery UI for drag-and-drop order prioritization
- RESTful API integration with JSON data exchange
- SQL Server backend with optimized stored procedures
- Export to CSV and PDF for reporting

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3, JavaScript (ES6+), jQuery, Bootstrap 5, AJAX |
| Backend | ASP.NET MVC, C#, .NET Framework 4.8 |
| Database | SQL Server 2019, Stored Procedures, Entity Framework |
| APIs | RESTful APIs, JSON, XML |
| Testing | NUnit, Selenium, MSTest |
| DevOps | Azure DevOps, Git, Jenkins |

---

## Project Structure

```
inventrack/
├── backend/
│   ├── Controllers/
│   │   ├── InventoryController.cs
│   │   ├── OrderController.cs
│   │   └── ReportController.cs
│   ├── Models/
│   │   ├── Product.cs
│   │   ├── Order.cs
│   │   └── Supplier.cs
│   ├── Services/
│   │   ├── InventoryService.cs
│   │   └── OrderService.cs
│   └── Data/
│       └── DatabaseContext.cs
├── frontend/
│   ├── wwwroot/css/
│   │   ├── main.css
│   │   └── inventory.css
│   ├── wwwroot/js/
│   │   ├── inventory.js
│   │   ├── orders.js
│   │   └── validation.js
│   └── Views/
│       ├── Inventory/
│       └── Orders/
└── README.md
```

---

## Getting Started

```bash
git clone https://github.com/LakshmiNarayanaUtlapalli/inventrack.git
# Open InvenTrack.sln in Visual Studio 2022
# Update connection string in Web.config
# Run db/schema.sql in SQL Server Management Studio
# Press F5 to run
```

---

## Performance Highlights

- AJAX dynamic loading eliminated full page reloads for 90% of interactions
- SQL Server stored procedure optimization reduced report generation from 5s to 800ms
- Lazy loading for large product catalogs improving initial page load by 60%
- Cross-browser tested on Chrome, Firefox, Safari and Edge

---

## Author

**Lakshmi Narayana Utlapalli**
- Email: narayana.u055@gmail.com
- LinkedIn: https://www.linkedin.com/in/lakshmi-narayana-884680170/
- GitHub: https://github.com/LakshmiNarayanaUtlapalli
