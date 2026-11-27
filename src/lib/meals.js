import { el, empty } from './elements.js';

export class MealSearcher {
  /* TODO útfæra rest */

  /**
   * 
   * @param {object} api 
   * @param {HTMLElement} baseElement 
   */
  constructor(api, baseElement) {
    this.api = api;
    this.baseElement = baseElement;
    this.results = el("div", {});
  }

  /**
   * @param {string} text
   */

  showMessage(text) {
    empty(this.results);
    this.results.appendChild(el("p",{},text));
  }

  /**
   * @param {string} query
   */

  async search(query) {
    if(!query.trim()) {
      this.showMessage("leitaðu");
      return;
    }
    this.showMessage("leita");

    let meals;
    try {
      meals = await this.api.search(query);
    }
    catch {
      this.showMessage("villa");
      return;
    }

    if (meals.length === 0) {
      this.showMessage("ekkert fannst");
      return;
    }

    const list = el("ul", {class: "results-list"});
    for (const meal of meals) {
      const item = el('li', { class: 'results-item' });
      const link = el('a', { href: `?id=${meal.id}` });
      const image = el('img', { src: meal.image });

      link.appendChild(image);
      link.appendChild(el('span', {}, meal.title));
      item.appendChild(link);
      list.appendChild(item);
    }

    empty(this.results);
    this.results.appendChild(list);
  }

  renderSearch() {
    const input = el("input", {});
    const form = el("form", {
        submit: (e) => {
          e.preventDefault();
          this.search(input.value);
        },
      },
      input,
      el('button', {}, 'Leita'),);
      this.baseElement.appendChild(form);
      this.baseElement.appendChild(this.results);
  }

  /**
   * @param {string} id
   */

  async renderMeal(id) {
    this.baseElement.appendChild(el("a", { href: "/" }, "til baka"));
    this.baseElement.appendChild(this.results);
    this.showMessage("sæki");

    let meal;
    try {
      meal = await this.api.lookup(id);
    }
    catch {
      this.showMessage("villa");
      return;
    }

    if(!meal) {
      this.showMessage("fann ekki uppskrift");
      return;
    }

    const ingredients = el("ul", {});
    for(const ingredient of meal.ingredients) {
      ingredients.appendChild(el("li", {}, `${ingredient.measure} ${ingredient.name}`));
    }

    empty(this.results);
    this.results.appendChild(el("h2", {}, meal.title));
    this.results.appendChild(el("img", { src: meal.image }));
    this.results.appendChild(ingredients);
    this.results.appendChild(el("p", {}, meal.instructions));
  }

  /* TODO útfæra önnur methods */

  /**
   * Birtir annaðhvort leitarform eða ákveðna uppskrift.
   * @param {string|null} id ID uppskriftar, ef ekki null er hún birt.
   */
  render(id = null) {
    if(id) {
      this.renderMeal(id);
    }
    else {
      this.renderSearch();
    }
    /* TODO útfæra */
  }
}
