from uuid import uuid4

from app.modules.pathways.routes import _concept_ids_to_remove


def test_concepts_used_by_remaining_pathways_stay_in_brain():
    unique = uuid4()
    shared = uuid4()

    assert _concept_ids_to_remove({unique, shared}, {shared}) == {unique}
