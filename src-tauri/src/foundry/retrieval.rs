//! Query formatting and vector-only diversification for document retrieval.

pub fn query_input(model: &str, query: &str) -> String {
    if model.to_ascii_lowercase().contains("qwen3-embedding") {
        format!("Instruct: Given a question, retrieve passages that answer the question\nQuery: {query}")
    } else {
        query.to_owned()
    }
}

/// Maximal marginal relevance, using cosine similarity on normalized vectors.
pub fn diversify(mut candidates: Vec<(usize, f32, Vec<f32>)>, limit: usize, minimum: f32) -> Vec<usize> {
    candidates.retain(|(_, score, vector)| score.is_finite() && *score >= minimum && !vector.is_empty() && vector.iter().all(|x| x.is_finite()));
    candidates.sort_by(|a, b| b.1.total_cmp(&a.1).then_with(|| a.0.cmp(&b.0)));
    let mut chosen: Vec<(usize, Vec<f32>)> = Vec::new();
    for _ in 0..limit.min(2).min(candidates.len()) {
        let (id, _, vector) = candidates.remove(0);
        chosen.push((id, vector));
    }
    while !candidates.is_empty() && chosen.len() < limit {
        let best = candidates.iter().enumerate().max_by(|(_, a), (_, b)| {
            let rank = |candidate: &(usize, f32, Vec<f32>)| {
                let redundancy = chosen.iter().filter_map(|(_, v)| {
                    if v.len() != candidate.2.len() { return None; }
                    Some(v.iter().zip(&candidate.2).map(|(x, y)| x * y).sum::<f32>())
                }).fold(0.0_f32, f32::max);
                0.8 * candidate.1 - 0.2 * redundancy
            };
            rank(a).total_cmp(&rank(b)).then_with(|| b.0.cmp(&a.0))
        }).map(|(index, _)| index).unwrap();
        let (id, _, vector) = candidates.remove(best);
        chosen.push((id, vector));
    }
    chosen.into_iter().map(|(id, _)| id).collect()
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn diversifies_redundant_hits_and_applies_threshold() {
        let candidates = vec![(0, 0.9, vec![1.0, 0.0]), (1, 0.89, vec![1.0, 0.0]), (2, 0.8, vec![0.0, 1.0]), (3, 0.1, vec![-1.0, 0.0])];
        assert_eq!(diversify(candidates, 3, 0.2), vec![0, 1, 2]);
    }
    #[test]
    fn formats_only_supported_query_models() {
        assert!(query_input("qwen3-embedding-0.6b", "teste").contains("Query: teste"));
        assert_eq!(query_input("other", "teste"), "teste");
    }
    #[test]
    fn preserves_top_semantic_evidence_before_diversifying() {
        let candidates = vec![(0, 0.90, vec![1.0, 0.0]), (1, 0.899, vec![1.0, 0.0]), (2, 0.85, vec![0.0, 1.0])];
        assert_eq!(diversify(candidates, 2, -1.0), vec![0, 1]);
    }
}
