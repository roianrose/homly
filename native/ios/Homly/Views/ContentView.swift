import SwiftUI

private enum HomlyStyle {
    static let olive = Color(red: 116 / 255, green: 125 / 255, blue: 99 / 255)
    static let ink = Color(red: 39 / 255, green: 42 / 255, blue: 36 / 255)
    static let paper = Color(red: 247 / 255, green: 247 / 255, blue: 242 / 255)
}

struct ContentView: View {
    @State private var destination = ""
    @State private var listings: [Listing] = []
    @State private var isLoading = false
    @State private var errorMessage: String?
    @State private var selectedTab = "Explorar"
    private let service = ListingService()

    var body: some View {
        VStack(spacing: 0) {
            HStack {
                Button { selectedTab = "Explorar" } label: {
                    Text("homly").font(.system(size: 28, weight: .bold, design: .rounded)).tracking(-1.5).foregroundStyle(HomlyStyle.ink)
                    + Text(".").font(.system(size: 28, weight: .bold)).foregroundStyle(HomlyStyle.olive)
                }
                .buttonStyle(.plain)
                Spacer()
                Image(systemName: "line.3.horizontal").font(.system(size: 18, weight: .medium)).foregroundStyle(HomlyStyle.ink)
            }
            .padding(.horizontal, 23)
            .padding(.vertical, 13)
            .background(.white)

            ScrollView {
                VStack(alignment: .leading, spacing: 0) {
                    Text(selectedTab == "Explorar" ? "V I A J A R,  A  T U  M A N E R A" : "H O M L Y  /  \(selectedTab.uppercased())")
                        .font(.system(size: 10, weight: .bold)).tracking(1.3).foregroundStyle(HomlyStyle.olive)
                    Text(selectedTab == "Explorar" ? "Encuentra un lugar\npara sentirte ahí." : "Tu próxima experiencia.")
                        .font(.system(size: 38, weight: .regular, design: .serif))
                        .foregroundStyle(HomlyStyle.ink)
                        .padding(.top, 15)
                    Text("Alojamientos con personalidad y lugares que hacen que cada viaje se sienta tuyo.")
                        .font(.system(size: 14)).lineSpacing(5).foregroundStyle(.secondary).padding(.top, 12)

                    HStack {
                        Image(systemName: "magnifyingglass").foregroundStyle(HomlyStyle.olive)
                        TextField("¿A dónde quieres ir?", text: $destination)
                            .submitLabel(.search)
                            .onSubmit { Task { await search() } }
                    }
                    .padding(15)
                    .background(.white)
                    .overlay(RoundedRectangle(cornerRadius: 5).stroke(Color.black.opacity(0.08)))
                    .padding(.top, 23)

                    Button { Task { await search() } } label: {
                        HStack {
                            Spacer()
                            Text(isLoading ? "Buscando…" : "Explorar alojamientos  ↗").font(.system(size: 13, weight: .semibold))
                            Spacer()
                        }
                        .foregroundStyle(.white).padding(.vertical, 16).background(HomlyStyle.olive).clipShape(RoundedRectangle(cornerRadius: 4))
                    }
                    .disabled(isLoading)
                    .padding(.top, 10)

                    Text("LUGARES PARA DESCUBRIR").font(.system(size: 10, weight: .bold)).tracking(1.5).foregroundStyle(HomlyStyle.olive).padding(.top, 31)
                    if isLoading {
                        ProgressView().tint(HomlyStyle.olive).padding(.top, 18)
                    }
                    if let errorMessage {
                        Text(errorMessage).font(.system(size: 13)).foregroundStyle(.red).padding(.top, 16)
                    }
                    if !isLoading && errorMessage == nil && listings.isEmpty {
                        Text("Todavía no hay alojamientos verificados para mostrar.")
                            .font(.system(size: 13)).foregroundStyle(.secondary).padding(.top, 16)
                    }
                    ForEach(listings) { listing in
                        VStack(alignment: .leading, spacing: 7) {
                            Text(listing.title).font(.system(size: 18, weight: .semibold)).foregroundStyle(HomlyStyle.ink)
                            Text("\(listing.city), \(listing.countryCode) · \(listing.maxGuests) huéspedes").font(.system(size: 12)).foregroundStyle(.secondary)
                            Text("\(listing.nightlyPrice) \(listing.currency) / noche").font(.system(size: 14, weight: .semibold)).foregroundStyle(HomlyStyle.ink)
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(17)
                        .background(.white)
                        .clipShape(RoundedRectangle(cornerRadius: 7))
                        .padding(.top, 12)
                    }
                }
                .padding(.horizontal, 23)
                .padding(.vertical, 28)
            }
            .background(HomlyStyle.paper)

            HStack {
                tab("magnifyingglass", "Explorar")
                tab("heart", "Guardados")
                tab("suitcase.rolling", "Viajes")
                tab("bubble.left", "Mensajes")
                tab("person.crop.circle", "Perfil")
            }
            .padding(.top, 10).padding(.bottom, 5)
            .background(.white)
        }
        .background(HomlyStyle.paper)
        .task { await search() }
    }

    private func tab(_ symbol: String, _ title: String) -> some View {
        Button { selectedTab = title } label: {
            VStack(spacing: 5) {
                Image(systemName: symbol).font(.system(size: 17))
                Text(title).font(.system(size: 9, weight: selectedTab == title ? .semibold : .regular))
            }
            .foregroundStyle(selectedTab == title ? HomlyStyle.olive : Color.gray)
            .frame(maxWidth: .infinity)
        }
        .buttonStyle(.plain)
    }

    @MainActor
    private func search() async {
        isLoading = true
        errorMessage = nil
        defer { isLoading = false }
        do {
            listings = try await service.fetchListings(city: destination)
        } catch {
            errorMessage = error.localizedDescription
        }
    }
}
