//----- API URLs -----//
var catURL = "https://www.themealdb.com/api/json/v1/1/categories.php";
var searchURL = "https://www.themealdb.com/api/json/v1/1/search.php?s=";
var lookupURL = "https://www.themealdb.com/api/json/v1/1/lookup.php?i=";
var filterURL = "https://www.themealdb.com/api/json/v1/1/filter.php?c=";

// page elements //
var catGrid = document.getElementById("categories-grid");
var mealGrid = document.getElementById("meals-grid");
var mealSec = document.getElementById("meals-section");
var catDesc = document.getElementById("category-description-section");
var mealDetail = document.getElementById("meal-details-section");
var searchBox = document.getElementById("search-input");

// page load  //
window.onload = function () {
    loadCategories();

    document.getElementById("search-btn").onclick = function () {
        if (searchBox.value.trim()) searchMeals(searchBox.value.trim());
    };

    searchBox.onkeypress = function (e) {
        if (e.key == "Enter" && searchBox.value.trim()) searchMeals(searchBox.value.trim());
    };

    document.getElementById("menu-btn").onclick = function () {
        document.getElementById("sidebar").classList.add("active");
        document.getElementById("sidebar-overlay").classList.add("active");
        document.getElementById("menu-btn").setAttribute("aria-expanded", "true");
    };

    document.getElementById("close-sidebar-btn").onclick = closeSidebar;
    document.getElementById("sidebar-overlay").onclick = closeSidebar;

    document.getElementById("logo-home").onclick = function (e) {
        e.preventDefault();
        mealSec.classList.add("hidden");
        catDesc.classList.add("hidden");
        mealDetail.classList.add("hidden");
        searchBox.value = "";
        window.scrollTo(0, 0);
    };
};

function closeSidebar() {
    document.getElementById("sidebar").classList.remove("active");
    document.getElementById("sidebar-overlay").classList.remove("active");
    document.getElementById("menu-btn").setAttribute("aria-expanded", "false");
}

//  get all categories  //
function loadCategories() {
    fetch(catURL)
        .then(function (res) { return res.json(); })
        .then(function (data) {
            showCategories(data.categories);
            showSidebarList(data.categories);
        })
        .catch(function (err) { console.log("Error: " + err); });
}

// show category cards //
function showCategories(list) {
    catGrid.innerHTML = "";
    for (var i = 0; i < list.length; i++) {
        var c = list[i];
        var div = document.createElement("div");
        div.className = "card";
        div.innerHTML = '<div class="card-img-wrapper"><img src="' + c.strCategoryThumb + '" alt="' + c.strCategory + '"><span class="badge">' + c.strCategory + '</span></div>';
        div.onclick = (function (name, desc) {
            return function () { loadMealsByCategory(name, desc); };
        })(c.strCategory, c.strCategoryDescription);
        catGrid.appendChild(div);
    }
}

// show list in sidebar //
function showSidebarList(list) {
    var ul = document.getElementById("sidebar-categories-list");
    ul.innerHTML = "";
    for (var i = 0; i < list.length; i++) {
        var c = list[i];
        var li = document.createElement("li");
        li.textContent = c.strCategory;
        li.onclick = (function (name, desc) {
            return function () { closeSidebar(); loadMealsByCategory(name, desc); };
        })(c.strCategory, c.strCategoryDescription);
        ul.appendChild(li);
    }
}

// load meals for a category  //
function loadMealsByCategory(name, desc) {
    mealDetail.classList.add("hidden");
    document.getElementById("current-category-title").textContent = name;
    document.getElementById("current-category-text").textContent = desc;
    catDesc.classList.remove("hidden");

    fetch(filterURL + name)
        .then(function (res) { return res.json(); })
        .then(function (data) { showMeals(data.meals, name); })
        .catch(function (err) { console.log("Error: " + err); });
}

// search meals  //
function searchMeals(query) {
    catDesc.classList.add("hidden");
    mealDetail.classList.add("hidden");

    fetch(searchURL + query)
        .then(function (res) { return res.json(); })
        .then(function (data) { showMeals(data.meals, query); })
        .catch(function (err) { console.log("Error: " + err); });
}

// show meal cards  //
function showMeals(meals, title) {
    mealGrid.innerHTML = "";
    mealSec.classList.remove("hidden");

    if (!meals || meals.length == 0) {
        mealGrid.innerHTML = '<p style="text-align:center;padding:20px;">No meals found for "' + title + '"</p>';
        return;
    }

    for (var i = 0; i < meals.length; i++) {
        var m = meals[i];
        var div = document.createElement("div");
        div.className = "card";
        div.innerHTML = '<div class="card-img-wrapper"><img src="' + m.strMealThumb + '" alt="' + m.strMeal + '"><span class="badge">' + title + '</span></div><div class="card-body"><div class="card-subtitle">' + title + '</div><div class="card-title">' + m.strMeal + '</div></div>';
        div.onclick = (function (id) {
            return function () { loadMealDetails(id); };
        })(m.idMeal);
        mealGrid.appendChild(div);
    }
    mealSec.scrollIntoView({ behavior: "smooth" });
}

// get meal details  //
function loadMealDetails(id) {
    fetch(lookupURL + id)
        .then(function (res) { return res.json(); })
        .then(function (data) { showMealDetails(data.meals[0]); })
        .catch(function (err) { console.log("Error: " + err); });
}

// show meal details  //
function showMealDetails(meal) {
    mealDetail.classList.remove("hidden");
    document.getElementById("breadcrumb-meal-name").textContent = meal.strMeal;
    document.getElementById("detail-img").src = meal.strMealThumb;
    document.getElementById("detail-title").textContent = meal.strMeal;
    document.getElementById("detail-category").textContent = meal.strCategory;
    document.getElementById("detail-tags").textContent = meal.strTags || "None";

    var src = document.getElementById("detail-source");
    if (meal.strSource) {
        src.href = meal.strSource;
        src.textContent = meal.strSource;
    } else {
        src.textContent = "Not available";
        src.removeAttribute("href");
    }

    var ingList = document.getElementById("ingredients-list");
    var meaList = document.getElementById("measures-list");
    ingList.innerHTML = "";
    meaList.innerHTML = "";

    var num = 1;
    for (var i = 1; i <= 20; i++) {
        var ing = meal["strIngredient" + i];
        var mea = meal["strMeasure" + i];
        if (ing && ing.trim() != "") {
            var li1 = document.createElement("li");
            li1.innerHTML = "<span>" + num + "</span> " + ing;
            ingList.appendChild(li1);

            var li2 = document.createElement("li");
            li2.textContent = (mea ? mea : "Some") + " : " + ing;
            meaList.appendChild(li2);
            num++;
        }
    }

    var stepList = document.getElementById("instructions-list");
    stepList.innerHTML = "";
    if (meal.strInstructions) {
        var steps = meal.strInstructions.split("\n");
        for (var j = 0; j < steps.length; j++) {
            if (steps[j].trim() != "") {
                var li = document.createElement("li");
                li.textContent = steps[j].trim();
                stepList.appendChild(li);
            }
        }
    }

    mealDetail.scrollIntoView({ behavior: "smooth" });
}