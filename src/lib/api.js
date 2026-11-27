import { sleep, error } from './helpers.js';

/** Hámarksfjöldi hráefna í svari frá API. */
const MAX_INGREDIENTS = 20;

/**
 * @param {object} meal
 * @returns {{name: string, measure: string }[]}
 */

function parseIngredients(meal) {
  const ingredients = [];

  for (let i=1; i<=MAX_INGREDIENTS; i++) {
    const name = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];

    if (name && name.trim()) {
      ingredients.push({name: name.trim(), measure: measure? measure.trim() : ""});
    }
  }
  return ingredients;
}

/**
 * @param {object} meal
 * @returns {object | null}
 */

function parseMeal(meal) {
  if(!meal || !meal.idMeal || !meal.strMeal) {
    return null;
  }

  return {
    id: meal.idMeal,
    title: meal.strMeal,
    image: meal.strMealThumb || "",
    instructions: meal.strInstructions || "",
    ingredients: parseIngredients(meal),
  };
}
/* TODO útfæra rest */
export class MealApi {
  /**
   * @param {string} baseUrl API base url.
   */
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
  }

  /**
   * @param {string} url
   * @returns {Promise<any>} 
   */

  async fetchJson(url) {
    const response = await fetch(url);

    if(!response.ok) {
      throw new Error("Villa")
    }
    return response.json();
  }

  /**
   * @param {string} query
   * @returns {Promise<object[]>}
   * 
   */

  async search(query) {
    if (query.includes("slow")) {
      await sleep(2);
    }

    if (query.includes("error")) {
      error("villa");
    }

    const cleanQuery = query.replace (/slow|error/g,"").trim();
    const json = await this.fetchJson(`${this.baseUrl}search.php?s=${encodeURIComponent(cleanQuery)}`);

    if (json.meals === null) {
      return [];
    }


    if(!Array.isArray(json.meals)) {
      throw new Error("villa");
    }

    return json.meals.map(parseMeal).filter((meal) => meal !== null);
        /* TODO útfæra */
  }

  /**
   * @param {string} id
   * @returns {Promise<object |null>}
   */

  async lookup(id) {
    const json = await this.fetchJson(`${this.baseUrl}lookup.php?i=${encodeURIComponent(id)}`);
    
    if(!Array.isArray(json.meals)) {
      return null;
    }

    return parseMeal(json.meals[0]);
  }
}
