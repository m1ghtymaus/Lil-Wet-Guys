"""Tests for serving the dashboard card."""

from __future__ import annotations

from custom_components.lil_wet_guys.const import CARD_FILE, DOMAIN, URL_BASE
from homeassistant.core import HomeAssistant
from homeassistant.loader import async_get_integration

from .conftest import make_entry, setup_entry


async def test_card_files_are_served_under_the_version(hass: HomeAssistant, hass_client) -> None:
    """The card and the drawings it imports share a versioned address, so an update is never half cached."""
    await setup_entry(hass, make_entry())
    version = (await async_get_integration(hass, DOMAIN)).version
    client = await hass_client()
    for path in (f"{URL_BASE}/{version}/{CARD_FILE}", f"{URL_BASE}/{version}/art/shelf.js", f"{URL_BASE}/{CARD_FILE}"):
        resp = await client.get(path)
        assert resp.status == 200, path
