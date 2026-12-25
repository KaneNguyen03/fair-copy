from fair_copy_batch import status


def test_says_it_is_not_built_yet() -> None:
    assert status == "not built yet"
