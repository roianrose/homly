import Foundation

private struct ListingsResponse: Decodable {
    let data: [Listing]
}

enum ListingServiceError: LocalizedError {
    case invalidBaseURL
    case invalidResponse
    case serverError(Int)

    var errorDescription: String? {
        switch self {
        case .invalidBaseURL: return "Configura HOMLY_API_BASE_URL con la dirección de la API."
        case .invalidResponse: return "La respuesta del servidor no es válida."
        case .serverError(let code): return "La API respondió con el código \(code)."
        }
    }
}

struct ListingService {
    private var baseURL: URL? {
        guard let raw = Bundle.main.object(forInfoDictionaryKey: "HOMLY_API_BASE_URL") as? String,
              !raw.isEmpty,
              let url = URL(string: raw),
              url.scheme == "https" || url.scheme == "http" else { return nil }
        return url
    }

    func fetchListings(city: String = "") async throws -> [Listing] {
        guard let baseURL else { throw ListingServiceError.invalidBaseURL }
        guard var components = URLComponents(url: baseURL.appending(path: "v1/listings"), resolvingAgainstBaseURL: false) else {
            throw ListingServiceError.invalidBaseURL
        }
        if !city.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
            components.queryItems = [URLQueryItem(name: "city", value: city.trimmingCharacters(in: .whitespacesAndNewlines))]
        }
        guard let url = components.url else { throw ListingServiceError.invalidBaseURL }
        var request = URLRequest(url: url)
        request.timeoutInterval = 15
        let (data, response) = try await URLSession.shared.data(for: request)
        guard let http = response as? HTTPURLResponse else { throw ListingServiceError.invalidResponse }
        guard (200..<300).contains(http.statusCode) else { throw ListingServiceError.serverError(http.statusCode) }
        return try JSONDecoder().decode(ListingsResponse.self, from: data).data
    }
}
