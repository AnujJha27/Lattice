from app.db.models.learning import Pathway, PathwayStatus
from app.modules.pathways.routes import _prepare_pathway_retry


def test_prepare_pathway_retry_resets_failed_pathway_and_keeps_depth():
    pathway = Pathway(
        status=PathwayStatus.FAILED,
        generation_metadata={"target_depth": "advanced"},
    )

    payload = _prepare_pathway_retry(pathway)

    assert pathway.status == PathwayStatus.GENERATING
    assert payload["pathway_id"] == str(pathway.id)
    assert payload["target_depth"] == "advanced"
