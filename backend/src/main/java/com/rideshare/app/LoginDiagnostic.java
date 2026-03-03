import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class LoginDiagnostic {
    public static void main(String[] args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        String pass = "Saha@93470";
        
        // Hashes from DB
        String h1 = "$2a$10$uhuNd15mocKC6QdjmVEH5hGODOUzKO7qkBCgrs.oFRUcyG.oFRUcyG";
        String h2 = "$2a$10$u.fgIb/AsB8661v0hSC7g.wzcbxspksHpJECukAdnJ00j8DW4iFfK";
        
        System.out.println("TESTING: " + pass);
        System.out.println("Hash 1 (Hemalatha): " + h1 + " -> MATCH: " + safeMatches(encoder, pass, h1));
        System.out.println("Hash 2 (Old/Expected): " + h2 + " -> MATCH: " + safeMatches(encoder, pass, h2));
    }
    
    private static boolean safeMatches(BCryptPasswordEncoder encoder, String pass, String hash) {
        try {
            return encoder.matches(pass, hash);
        } catch (Exception e) {
            return false;
        }
    }
}
