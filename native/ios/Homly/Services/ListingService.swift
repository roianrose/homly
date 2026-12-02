import Foundation

private struct ListingsResponse: Decodable {
    let data: [Listing]
}

enum ListingServiceError: LocalizedError {
    case invalidResponse
    case serverError

    var errorDescription: String? {
        switch self {
        case .invalidResponse: return "La respuesta del servidor no es válida."
        case .serverError: return "No pudimos cargar los alojamientos. Intenta de nuevo."
        }
    }
}

struct ListingService {
    // Replace with the production API host before release.
    private let baseURL = URL(string: "https://api.homly.example")!

    func fetchListings(city: String = "") async throws -> [Listing] {
        var components = URLComponents(url: baseURL.appending(path: "v1/listings"), resolvingAgainstBaseURL: false)!
        if !city.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
            components.queryItems = [URLQueryItem(name: "city", value: city.trimmingCharacters(in: .whitespacesAndNewlines))]
        }
        let (data, response) = try await URLSession.shared.data(from: components.url!)
        guard let http = response as? HTTPURLResponse else { throw ListingServiceError.invalidResponse }
        guard (200..<300).contains(http.statusCode) else { throw ListingServiceError.serverError }
        return try JSONDecoder().decode(ListingsResponse.self, from: data).data
    }
}
