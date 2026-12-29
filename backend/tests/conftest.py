import pytest
from app.core.security import _rate_buckets

@pytest.fixture(autouse=True)
def clear_rate_limits():
    _rate_buckets.clear()
    yield
