"""Проверки реального каталога: поиск, настройки, навигация и адаптивность."""

import json
from pathlib import Path
import pytest
from playwright.async_api import expect
from pages.main_page import MainPage

pytestmark = pytest.mark.asyncio


@pytest.fixture
async def page(browser):
    """Отдельный контекст без localStorage предыдущего теста."""
    context = await browser.new_context()
    page = await context.new_page()
    yield page
    await context.close()


@pytest.fixture
async def main(page, base_url):
    """Открытый Page Object с настоящим HTTP-сервером."""
    main_page = MainPage(page)
    main_page.base_url = base_url
    await main_page.open()
    await expect(main_page.cards.first).to_be_visible()
    return main_page


async def test_all_addresses(page, base_url):
    """Даже без JavaScript доступны все исходные работы ровно по разу."""
    expected = json.loads(Path('tests/catalog.json').read_text())
    context = await page.context.browser.new_context(java_script_enabled=False)
    static = await context.new_page()
    actual = []
    for name in ['index', 'experiments']:
        await static.goto(f'{base_url}/{name}.html')
        for link in await static.locator('.launch, #results a').all():
            url = await link.get_attribute('href')
            assert Path(url).is_file()
            actual.append(url)
    assert sorted(actual) == expected
    await context.close()


async def test_search(main):
    """Поиск учитывает название, тег, задачу, очистку и пустую выдачу."""
    for query, count in [('Арканоид', 1), ('Three.js', 2),
                         ('расположение мин', 1), ('xyzabc', 0), ('', 40)]:
        await main.search(query)
        await expect(main.cards).to_have_count(count)
        await expect(main.page.locator('#noResults')).to_be_visible(
            visible=count == 0)


async def test_preferences(main):
    """Проверяем клавиатуру и перенос настроек между страницами."""
    await main.theme_label.click()
    await main.theme_label.focus()
    await main.page.keyboard.press('Tab')
    await expect(main.page.locator('#language')).to_be_focused()
    await main.page.keyboard.press('Enter')
    await main.page.locator('.brand').click()
    html = main.page.locator('html')
    await expect(html).to_have_attribute('lang', 'en')
    await expect(html).to_have_attribute('data-theme', 'dark')
    await main.page.reload()
    await expect(main.page.locator('h1:visible')).to_contain_text('Web workshop')


async def test_launch(main):
    """Открываем саму игру из поиска."""
    await main.search('Арканоид')
    await main.cards.locator('a').click()
    await expect(main.page).to_have_url(f'{main.base_url}/arcanoid_o3.html')
    await expect(main.page.locator('canvas').first).to_be_visible()


@pytest.mark.parametrize('width', [320, 360, 390, 768, 1024, 1440, 2560])
async def test_layout(main, width):
    """Список и витрина помещаются в экран."""
    await main.page.set_viewport_size({'width': width, 'height': 900})
    for name in ['index', 'experiments']:
        await main.page.goto(f'{main.base_url}/{name}.html')
        assert await main.page.evaluate(
            'document.documentElement.scrollWidth') <= width
